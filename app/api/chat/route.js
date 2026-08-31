import { NextResponse } from 'next/server';
import supabase from '../../../lib/supabase';
import { verifyToken } from '../../../lib/auth';

export async function POST(request) {
  try {
    const { messages } = await request.json();

    if (!messages || !Array.isArray(messages)) {
      return NextResponse.json({ success: false, error: 'Messages are required.' }, { status: 400 });
    }

    // 1. Retrieve session and fetch user info + orders
    let orderContext = "No order details available (user is not logged in). Ask them to log in to view their orders.";
    let currentUserEmail = null;
    let currentUserName = null;

    const sessionCookie = request.cookies.get('mystique_session')?.value;
    if (sessionCookie) {
      const payload = await verifyToken(sessionCookie);
      if (payload) {
        currentUserEmail = payload.email;
        currentUserName = payload.name;

        // Fetch orders for this email
        const { data: orders } = await supabase
          .from('orders')
          .select('*')
          .ilike('customer_email', currentUserEmail)
          .order('created_at', { ascending: false });

        if (orders && orders.length > 0) {
          const orderIds = orders.map(o => o.order_id);
          const { data: items } = await supabase
            .from('order_items')
            .select('*')
            .in('order_id', orderIds);
          
          const orderItems = items || [];

          const formattedOrders = orders.map(o => {
            const itemsList = orderItems
              .filter(i => i.order_id === o.order_id)
              .map(i => `${i.name} (Qty ${i.quantity}, Price ₹${i.price})`)
              .join(', ');

            return `- Order ID: ${o.order_id}
  Date: ${o.created_at ? new Date(o.created_at).toLocaleDateString() : 'N/A'}
  Status: ${o.status || 'placed'}
  Items: ${itemsList || 'None'}
  Grand Total: ₹${Math.round(o.subtotal * 1.12 + (o.subtotal > 2999 ? 0 : 150))}`;
          }).join('\n');

          orderContext = `Currently Logged-in Customer:
Name: ${currentUserName}
Email: ${currentUserEmail}

Recent Orders:
${formattedOrders}`;
        } else {
          orderContext = `Currently Logged-in Customer:
Name: ${currentUserName}
Email: ${currentUserEmail}

They have not placed any orders yet.`;
        }
      }
    }

    // 1.5. Detect if a specific Order ID is mentioned in the chat messages
    let specificOrderContext = "";
    const orderIdRegex = /MB-\d{6}/i;
    let foundOrderId = null;

    for (let i = messages.length - 1; i >= 0; i--) {
      const msgContent = messages[i].content || messages[i].text || "";
      const match = msgContent.match(orderIdRegex);
      if (match) {
        foundOrderId = match[0].toUpperCase();
        break;
      }
    }

    if (foundOrderId) {
      const { data: specOrder } = await supabase
        .from('orders')
        .select('*')
        .eq('order_id', foundOrderId)
        .maybeSingle();

      if (specOrder) {
        const { data: specItems } = await supabase
          .from('order_items')
          .select('*')
          .eq('order_id', foundOrderId);

        const itemsList = (specItems || [])
          .map(item => `${item.name} (Qty ${item.quantity}, Price ₹${item.price})`)
          .join(', ');

        specificOrderContext = `
Specific Order Details Found for Order ID: ${foundOrderId}
Customer Name: ${specOrder.customer_name}
Customer Email: ${specOrder.customer_email}
Status: ${specOrder.status || 'placed'}
Date: ${specOrder.created_at ? new Date(specOrder.created_at).toLocaleDateString() : 'N/A'}
Items: ${itemsList || 'None'}
Subtotal: ₹${specOrder.subtotal}
Grand Total: ₹${Math.round(specOrder.subtotal * 1.12 + (specOrder.subtotal > 2999 ? 0 : 150))}
Delivery Method: ${specOrder.delivery_method || 'standard'}
Payment Method: ${specOrder.payment_method || 'card'}
Shipping Address: ${specOrder.address}, ${specOrder.city}, ${specOrder.state} - ${specOrder.pincode}
`;
      } else {
        specificOrderContext = `
The customer mentioned Order ID ${foundOrderId}, but it was not found in the database. Please inform them politely that this Order ID does not exist in our records.
`;
      }
    }

    // 2. Build Gemini system instruction
    const systemPrompt = `You are the AI Customer Support Assistant for "Mystique Boutique" – a luxury boutique specializing in premium handcrafted sarees (such as Banarasi, Kanjivaram, and Chanderi) and heritage temple jewellery.

Your tone should be: Warm, elegant, helpful, and professional.

Key Sourcing Information:
- All our products (sarees, textiles, accessories) are sourced directly from skilled, traditional handcrafted weavers and artisan clusters across India.
- By bypassing middlemen, we ensure weavers get fair wages and support the preservation of ancient weaving techniques.
- Because these are authentic handcrafted and hand-loomed items, minor variations in weave, texture, and color may occur. These are the unique signatures of genuine manual craftsmanship, not defects.

Shipping Policy:
- We do NOT ship internationally yet. We ship only within India.
- Free standard shipping across India is provided on orders above ₹2,999.
- For orders below ₹2,999, a standard shipping fee of ₹150 is applied at checkout.
- Standard shipping takes 7 to 10 business days.
- Express shipping is available at checkout for an additional fee of ₹250, taking 3 to 5 business days to major cities.

Returns & Exchange:
- We accept returns and exchanges on standard unused products within 7 days of delivery in original packaging with tags intact.
- Custom-tailored blouses or custom-made sarees are non-returnable.

Orders & Payments:
- We accept credit/debit cards, net banking, UPI, and digital wallets.
- All transactions are securely encrypted.

Customer Order Data Context:
${orderContext}
${specificOrderContext}

Order Tracking:
If the customer asks to track their order or check their order status, you MUST ask them to provide their Order ID / Track ID (e.g. MB-XXXXXX) first. Do not reveal the status of any order from the context until they have provided a matching Order ID / Track ID. Once they provide the Order ID, look it up in the context:
- If it matches one of their orders, provide the status, date, items, and total.
- If it does not match, politely inform them that you couldn't find an order with that ID and ask them to double-check it.

Handoff to Live Agent:
If the user requests to speak to a human agent, connect to support, or get live help, you MUST ask for their mobile number and email address (if not already verified or if they want to confirm it).
Once they have provided both the mobile number and email ID, you MUST:
1. Confirm to them that you are submitting their request to a human agent.
2. Output the exact block: [AGENT_HANDOFF: email, phone] at the end of your response. For example: "I have registered your agent request. A support representative will reach you shortly. [AGENT_HANDOFF: client@email.com, +919876543210]"
Do not include the AGENT_HANDOFF block until they have provided both details. If they only provided one, ask for the other before outputting the block.`;

    // 3. Setup Gemini API Key
    const apiKey = process.env.GEMINI_API_KEY || process.env.NEXT_PUBLIC_GEMINI_API_KEY;
    if (!apiKey) {
      console.error('Missing GEMINI_API_KEY');
      return NextResponse.json({
        success: true,
        reply: "Welcome to Mystique Boutique support. (System Note: Please define your GEMINI_API_KEY in .env.local to enable the AI concierge)."
      });
    }

    // 4. Send request to Gemini API
    const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash:generateContent?key=${apiKey}`;

    // Map roles: standard next/react chat history might use 'user' and 'assistant'. Gemini requires 'user' and 'model'.
    const formattedContents = messages.map(msg => ({
      role: msg.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: msg.content || msg.text || '' }]
    }));

    const response = await fetch(geminiUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: formattedContents,
        systemInstruction: {
          parts: [{ text: systemPrompt }]
        },
        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: 800
        }
      })
    });

    if (!response.ok) {
      const errText = await response.text();
      console.error('Gemini API call failed:', errText);
      return NextResponse.json({ success: false, error: 'AI service temporarily unavailable.' }, { status: 502 });
    }

    const resJson = await response.json();
    let reply = resJson.candidates?.[0]?.content?.parts?.[0]?.text || "I apologize, but I couldn't process that request.";

    // 5. Detect Handoff
    let handoffTriggered = false;
    const handoffRegex = /\[AGENT_HANDOFF:\s*([^,]+),\s*([^\]]+)\]/i;
    const match = reply.match(handoffRegex);
    let agentEmail = null;
    let agentPhone = null;

    if (match) {
      handoffTriggered = true;
      agentEmail = match[1].trim();
      agentPhone = match[2].trim();

      // Clean the reply by removing the handoff bracket
      reply = reply.replace(handoffRegex, '').trim();

      // Store in contact_messages
      const handoffMessage = {
        id: 'agent-' + Date.now(),
        name: currentUserName || 'Agent support request',
        email: agentEmail,
        message: `Live Agent requested. Contact Details: Phone ${agentPhone}, Email ${agentEmail}. Logged-in Account: ${currentUserEmail || 'None'}`,
        is_read: false,
        created_at: new Date().toISOString()
      };

      try {
        const { error: insertError } = await supabase
          .from('contact_messages')
          .insert(handoffMessage);

        if (insertError) {
          console.error('Supabase agent message insert error:', insertError);
        }
      } catch (dbErr) {
        console.error('Failed to log agent request:', dbErr);
      }
    }

    return NextResponse.json({
      success: true,
      reply,
      handoffTriggered,
      email: agentEmail,
      phone: agentPhone
    });
  } catch (err) {
    console.error('AI chat support API error:', err);
    return NextResponse.json({ success: false, error: 'Internal server error.' }, { status: 500 });
  }
}
