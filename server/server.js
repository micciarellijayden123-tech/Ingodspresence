    const itemsHtml = (order.items || [])
      .map((i) => `<li>${escapeHtml(i.name)}${i.size ? ` (${escapeHtml(i.size)})` : ''} — ${i.qty} × R${(i.price * i.qty).toFixed(2)}</li>`)
      .join('');
    const html = `<p>Thank you for your Ingodspresence order.</p><p><strong>Order ID:</strong> ${escapeHtml(paypalId)}<br/><strong>Total:</strong> R${total.toFixed(2)}</p><ul>${itemsHtml}</ul><p>We appreciate your support.</p>`;
    const textItems = (order.items || [])
      .map((i) => `- ${i.name}${i.size ? ` (${i.size})` : ''} × ${i.qty}: R${(i.price * i.qty).toFixed(2)}`)
      .join('\n');
    const text = `Thank you for your Ingodspresence order.\n\nOrder ID: ${paypalId}\nTotal: R${total.toFixed(2)}\n\nItems:\n${textItems}\n\nWe appreciate your support.`;
