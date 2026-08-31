import { NextResponse } from 'next/server';
import supabase from '../../../lib/supabase';
import { verifyToken } from '../../../lib/auth';

const APPS_SCRIPT_URL = "https://script.google.com/macros/s/AKfycby8WWbcXeY4LHbXQijSMJjTM9G06Brz_C2mAFmMds37FR7L0tK3rROfW2RpKxyo3NY4rQ/exec";

export async function POST(request) {
  try {
    const { name, email, message } = await request.json();

    if (!name || !email || !message) {
      return NextResponse.json({ success: false, error: 'All fields are required.' }, { status: 400 });
    }

    const newMessage = {
      id: 'msg-' + Date.now(),
      name,
      email,
      message,
      is_read: false,
      created_at: new Date().toISOString()
    };

    // 1. Save to Supabase
    const { error: insertError } = await supabase.from('contact_messages').insert(newMessage);
    if (insertError) {
      console.error('Contact message insert error:', insertError);
    }

    // 2. Post to Google Apps Script Web App (Server-to-Server, bypasses CORS)
    let scriptSuccess = false;
    try {
      const scriptRes = await fetch(APPS_SCRIPT_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, message })
      });
      if (scriptRes.ok) {
        scriptSuccess = true;
      }
    } catch (scriptError) {
      console.error('Failed to post to Google Apps Script:', scriptError.message);
    }

    return NextResponse.json({ 
      success: true, 
      message: 'Inquiry saved successfully.',
      scriptSynced: scriptSuccess 
    });
  } catch (error) {
    console.error('Contact Form API error:', error);
    return NextResponse.json({ success: false, error: 'Internal server error.' }, { status: 500 });
  }
}

// Admin can retrieve messages (GET /api/contact)
export async function GET(request) {
  const sessionCookie = request.cookies.get('mystique_session')?.value;
  if (!sessionCookie) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const payload = await verifyToken(sessionCookie);
  if (!payload || payload.role !== 'admin') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
  }

  try {
    const { data: messages, error } = await supabase
      .from('contact_messages')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Contact messages fetch error:', error);
      return NextResponse.json([], { status: 500 });
    }

    // Map to frontend format
    const mapped = (messages || []).map(m => ({
      id: m.id,
      name: m.name,
      email: m.email,
      message: m.message,
      timestamp: m.created_at
    }));

    return NextResponse.json(mapped);
  } catch (e) {
    return NextResponse.json({ error: 'Failed to read messages' }, { status: 500 });
  }
}
