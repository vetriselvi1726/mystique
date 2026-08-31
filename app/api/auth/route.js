import { NextResponse } from 'next/server';
import supabase from '../../../lib/supabase';
import { comparePassword, hashPassword, signToken, verifyToken } from '../../../lib/auth';

export async function GET(request) {
  const sessionCookie = request.cookies.get('mystique_session')?.value;
  if (!sessionCookie) {
    return NextResponse.json({ user: null }, { status: 200 });
  }

  const payload = await verifyToken(sessionCookie);
  if (!payload) {
    return NextResponse.json({ user: null }, { status: 200 });
  }

  return NextResponse.json({ user: { id: payload.id, name: payload.name, email: payload.email, role: payload.role } });
}

export async function POST(request) {
  try {
    const body = await request.json();
    const { action } = body;

    if (action === 'logout') {
      const response = NextResponse.json({ success: true, message: 'Logged out successfully.' });
      response.cookies.set('mystique_session', '', { path: '/', maxAge: 0 });
      return response;
    }

    if (action === 'login') {
      const { email, password } = body;
      if (!email || !password) {
        return NextResponse.json({ success: false, error: 'Email and password are required.' }, { status: 400 });
      }

      const { data: user, error } = await supabase
        .from('users')
        .select('*')
        .ilike('email', email)
        .single();

      if (error || !user) {
        return NextResponse.json({ success: false, error: 'Invalid email or password.' }, { status: 401 });
      }

      if (!(await comparePassword(password, user.password_hash))) {
        return NextResponse.json({ success: false, error: 'Invalid email or password.' }, { status: 401 });
      }

      const token = await signToken({ id: user.id, name: user.name, email: user.email, role: user.role });
      const response = NextResponse.json({
        success: true,
        user: { id: user.id, name: user.name, email: user.email, role: user.role }
      });

      response.cookies.set('mystique_session', token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        path: '/',
        maxAge: 60 * 60 * 2 // 2 hours
      });

      return response;
    }

    if (action === 'register') {
      const { name, email, password } = body;
      if (!name || !email || !password) {
        return NextResponse.json({ success: false, error: 'All fields are required.' }, { status: 400 });
      }

      // Check if user already exists
      const { data: existing } = await supabase
        .from('users')
        .select('id')
        .ilike('email', email)
        .single();

      if (existing) {
        return NextResponse.json({ success: false, error: 'User with this email already exists.' }, { status: 400 });
      }

      const password_hash = await hashPassword(password);
      const newUser = {
        id: 'user-' + Date.now(),
        name,
        email,
        password_hash,
        role: 'user',
        created_at: new Date().toISOString()
      };

      const { error: insertError } = await supabase.from('users').insert(newUser);
      if (insertError) {
        console.error('Register insert error:', insertError);
        return NextResponse.json({ success: false, error: 'Failed to create account.' }, { status: 500 });
      }

      const token = await signToken({ id: newUser.id, name: newUser.name, email: newUser.email, role: newUser.role });
      const response = NextResponse.json({
        success: true,
        user: { id: newUser.id, name: newUser.name, email: newUser.email, role: newUser.role }
      });

      response.cookies.set('mystique_session', token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        path: '/',
        maxAge: 60 * 60 * 2
      });

      return response;
    }

    return NextResponse.json({ success: false, error: 'Invalid action.' }, { status: 400 });
  } catch (error) {
    console.error('Auth API Error:', error);
    return NextResponse.json({ success: false, error: 'Internal server error.' }, { status: 500 });
  }
}
