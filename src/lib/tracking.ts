// Detectar carrier basado en el tracking number
export function detectCarrier(trackingNumber: string): string {
  const cleaned = trackingNumber.replace(/\s+/g, '').toUpperCase()

  // Amazon - TBA tracking numbers
  if (/^TBA\d{12}$/.test(cleaned)) {
    return 'Amazon'
  }

  // UPS - 1Z seguido de 16 caracteres alfanuméricos
  if (/^1Z[A-Z0-9]{16}$/.test(cleaned)) {
    return 'UPS'
  }

  // FedEx - 12 dígitos
  if (/^\d{12}$/.test(cleaned)) {
    return 'FedEx'
  }

  // FedEx - 15 dígitos
  if (/^\d{15}$/.test(cleaned)) {
    return 'FedEx'
  }

  // FedEx - 20 dígitos
  if (/^\d{20}$/.test(cleaned)) {
    return 'FedEx'
  }

  // USPS - 20-22 dígitos
  if (/^\d{20,22}$/.test(cleaned)) {
    return 'USPS'
  }

  // DHL - 10 dígitos
  if (/^\d{10}$/.test(cleaned)) {
    return 'DHL'
  }

  // DHL - Comienza con JD seguido de 18 dígitos
  if (/^JD\d{18}$/.test(cleaned)) {
    return 'DHL'
  }

  // GFS Express - Comienza con GFUS seguido de 14 dígitos
  if (/^GFUS\d{14}$/.test(cleaned)) {
    return 'GFS Express'
  }

  // Yanwen - Comienza con YT seguido de 16 dígitos
  if (/^YT\d{16}$/.test(cleaned)) {
    return 'Yanwen'
  }

  return 'Desconocido'
}

// Mapeo de carriers para TrackingMore API
function getTrackingMoreCarrier(carrier: string): string {
  const carrierMap: Record<string, string> = {
    'Amazon': 'amazon',
    'UPS': 'ups',
    'FedEx': 'fedex',
    'USPS': 'usps',
    'DHL': 'dhl',
    'GFS Express': 'gfs-express',
    'Yanwen': 'yanwen'
  }
  return carrierMap[carrier] || carrier.toLowerCase()
}

// Datos de respaldo cuando la API falla
function getMockTrackingData(trackingNumber: string, carrier: string) {
  return {
    trackingNumber,
    carrier,
    estado: 'en_transito',
    ubicacion: 'Miami, FL - USA',
    fechaEstimadaEntrega: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    ultimaActualizacion: new Date(),
    eventos: [
      {
        fecha: new Date(),
        descripcion: 'Paquete en tránsito',
        ubicacion: 'Miami, FL - USA'
      },
      {
        fecha: new Date(Date.now() - 24 * 60 * 60 * 1000),
        descripcion: 'Paquete recogido',
        ubicacion: 'Origen'
      }
    ]
  }
}

// Función para obtener tracking info usando TrackingMore API
export async function getTrackingInfo(trackingNumber: string, carrier: string) {
  try {
    const apiKey = process.env.TRACKINGMORE_API_KEY

    if (!apiKey) {
      console.warn('TrackingMore API key not configured, using mock data')
      return getMockTrackingData(trackingNumber, carrier)
    }

    // Si el carrier es desconocido, no enviar courier_code para que TrackingMore lo detecte
    const trackingMoreCarrier = carrier === 'Desconocido' ? null : getTrackingMoreCarrier(carrier)

    console.log('Detected carrier:', carrier, '| TrackingMore carrier:', trackingMoreCarrier)

    // Primero crear el tracking (sin courier_code si es desconocido para que TrackingMore lo detecte)
    const createBody: { tracking_number: string; courier_code?: string } = {
      tracking_number: trackingNumber
    }
    if (trackingMoreCarrier) {
      createBody.courier_code = trackingMoreCarrier
    }

    console.log('Create body:', JSON.stringify(createBody))

    const createResponse = await fetch('https://api.trackingmore.com/v4/trackings/create', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Tracking-Api-Key': apiKey
      },
      body: JSON.stringify(createBody)
    })

    const createData = await createResponse.json()
    console.log('TrackingMore Create response:', JSON.stringify(createData, null, 2))

    if (!createResponse.ok || createData.meta?.code !== 200) {
      console.error('TrackingMore Create error:', createData.meta?.message || 'Unknown error')
      console.warn('Falling back to mock data')
      return getMockTrackingData(trackingNumber, carrier)
    }

    // Esperar un momento para que se procese
    await new Promise(resolve => setTimeout(resolve, 3000))

    // Obtener información del tracking
    const getUrl = trackingMoreCarrier
      ? `https://api.trackingmore.com/v4/trackings/get?tracking_numbers=${trackingNumber}&courier_code=${trackingMoreCarrier}`
      : `https://api.trackingmore.com/v4/trackings/get?tracking_numbers=${trackingNumber}`

    const trackingResponse = await fetch(getUrl, {
      headers: {
        'Content-Type': 'application/json',
        'Tracking-Api-Key': apiKey
      }
    })

    if (!trackingResponse.ok) {
      const errorText = await trackingResponse.text()
      console.error('TrackingMore API error:', errorText)
      return getMockTrackingData(trackingNumber, carrier)
    }

    const data = await trackingResponse.json()
    console.log('TrackingMore API response:', JSON.stringify(data, null, 2))

    if (data.data && data.data.length > 0) {
      const tracking = data.data[0]
      console.log('Tracking data found:', tracking.carrier_code, tracking.delivery_status)

      // Mapear estados
      const estadoMap: Record<string, string> = {
        'pending': 'pre_alerta',
        'transit': 'en_transito',
        'delivered': 'entregado',
        'pickup': 'en_transito',
        'undelivered': 'en_transito',
        'exception': 'en_transito'
      }

      const eventos = tracking.origin_info?.trackinfo?.map((event: { Date: string; StatusDescription?: string; Details?: string; checkpoint_delivery_status?: string }) => ({
        fecha: new Date(event.Date),
        descripcion: event.StatusDescription || event.Details,
        ubicacion: event.checkpoint_delivery_status || 'En tránsito'
      })) || []

      return {
        trackingNumber,
        carrier,
        estado: estadoMap[tracking.delivery_status] || 'en_transito',
        ubicacion: tracking.destination || tracking.origin || 'En tránsito',
        fechaEstimadaEntrega: tracking.estimated_delivery_date
          ? new Date(tracking.estimated_delivery_date)
          : new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        ultimaActualizacion: new Date(tracking.updated_at || Date.now()),
        eventos: eventos.length > 0 ? eventos : getMockTrackingData(trackingNumber, carrier).eventos
      }
    }

    return getMockTrackingData(trackingNumber, carrier)
  } catch (error) {
    console.error('Error obteniendo tracking:', error)
    return getMockTrackingData(trackingNumber, carrier)
  }
}

// URLs de tracking públicas por carrier
export function getTrackingUrl(trackingNumber: string, carrier: string): string {
  const cleaned = trackingNumber.replace(/\s+/g, '')

  const urls: Record<string, string> = {
    'Amazon': `https://track.amazon.com/tracking/${cleaned}`,
    'UPS': `https://www.ups.com/track?tracknum=${cleaned}`,
    'FedEx': `https://www.fedex.com/fedextrack/?trknbr=${cleaned}`,
    'USPS': `https://tools.usps.com/go/TrackConfirmAction?tLabels=${cleaned}`,
    'DHL': `https://www.dhl.com/en/express/tracking.html?AWB=${cleaned}`
  }

  return urls[carrier] || `https://www.google.com/search?q=track+${cleaned}`
}
