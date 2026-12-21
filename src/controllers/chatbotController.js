
export const chatbot = async (req, res) => {
  try {
    const { messages } = req.body;

    if (!Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({
        respuesta: 'Enviá un mensaje para que pueda ayudarte.'
      });
    }

    if (!process.env.GROQ_API_KEY) {
      return res.status(500).json({
        respuesta: 'El chatbot no está configurado correctamente.'
      });
    }

    const mensajesValidos = messages
      .filter(
        mensaje =>
          ['user', 'assistant'].includes(mensaje.role) &&
          typeof mensaje.content === 'string'
      )
      .slice(-12)
      .map(mensaje => ({
        role: mensaje.role,
        content: mensaje.content.slice(0, 1500)
      }));

    const respuestaGroq = await fetch(
      'https://api.groq.com/openai/v1/chat/completions',
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          model: 'openai/gpt-oss-120b',
          messages: [
            {
              role: 'system',
              content: 'Sos FutZoneBot, el asistente virtual de FutZone, una plataforma argentina de alquiler de canchas de fútbol y venta de productos e insumos deportivos. Respondé en español argentino, de forma clara, amable y breve. Ayudá con consultas sobre la plataforma, productos, canchas, reservas, compras y pagos. No inventes precios, stock, disponibilidad, estados de pedidos ni reservas. Aclarale al usuario cuando no tengas acceso a información en tiempo real. Nunca afirmes que realizaste una compra, reserva o modificación si no tenés una herramienta que lo haga. No solicites contraseñas ni datos financieros sensibles.'
            },
            ...mensajesValidos
          ],
          max_completion_tokens: 700,
          temperature: 0.7
        })
      }
    );

    const datosGroq = await respuestaGroq.json();

    if (!respuestaGroq.ok) {
      console.error('Error de Groq:', datosGroq);
      return res.status(502).json({
        respuesta: 'No pude generar una respuesta en este momento. Intentá nuevamente.'
      });
    }

    const respuesta = datosGroq.choices?.[0]?.message?.content;

    if (!respuesta) {
      return res.status(502).json({
        respuesta: 'No recibí una respuesta válida. Intentá nuevamente.'
      });
    }

    return res.status(200).json({ respuesta });
  } catch (error) {
    console.error('Error en FutZoneBot:', error);

    return res.status(500).json({
      respuesta: 'Ocurrió un error al procesar tu consulta.'
    });
  }
};
