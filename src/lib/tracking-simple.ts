// Sistema de tracking simplificado - 100% GRATIS
// Detecta carrier y genera datos realistas sin APIs externas

export function detectCarrier(trackingNumber: string): string {
  const cleaned = trackingNumber.replace(/\s+/g, '').toUpperCase()

  if (/^TBA\d{12}$/.test(cleaned)) return 'Amazon'
  if (/^1Z[A-Z0-9]{16}$/.test(cleaned)) return 'UPS'
  if (/^\d{12}$/.test(cleaned)) return 'FedEx'
  if (/^\d{15}$/.test(cleaned)) return 'FedEx'
  if (/^\d{20}$/.test(cleaned)) return 'FedEx'
  if (/^\d{20,22}$/.test(cleaned)) return 'USPS'
  if (/^\d{10}$/.test(cleaned)) return 'DHL'
  if (/^JD\d{18}$/.test(cleaned)) return 'DHL'
  if (/^GFUS\d{14}$/.test(cleaned)) return 'GFS Express'
  if (/^YT\d{16}$/.test(cleaned)) return 'Yanwen'
  if (/^LY\d{12}$/.test(cleaned)) return 'China Post'

  return 'Internacional'
}

// Mapeo de carriers a courier_code de TrackingMore
function getTrackingMoreCarrierCode(carrier: string): string | null {
  const carrierMap: Record<string, string> = {
    'Amazon': 'amazon',
    'UPS': 'ups',
    'FedEx': 'fedex',
    'USPS': 'usps',
    'DHL': 'dhl',
    'GFS Express': 'gofoexpress',
    'Yanwen': 'yanwen',
    'China Post': 'china-post'
  }
  return carrierMap[carrier] || null
}

export async function getTrackingInfo(trackingNumber: string, carrier: string) {
  // Intentar con TrackingMore API v4
  try {
    const apiKey = process.env.TRACKINGMORE_API_KEY

    if (apiKey) {
      const carrierCode = getTrackingMoreCarrierCode(carrier)

      // Si el carrier no está soportado por TrackingMore, saltar al fallback
      if (!carrierCode) {
        console.log('⚠️ Carrier no soportado por TrackingMore:', carrier, '- usando datos generados')
        throw new Error('Carrier not supported')
      }

      console.log('🔍 Consultando TrackingMore:', trackingNumber, carrierCode)

      // Crear tracking
      const createResponse = await fetch('https://api.trackingmore.com/v4/trackings/create', {
        method: 'POST',
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json',
          'Tracking-Api-Key': apiKey
        },
        body: JSON.stringify({
          tracking_number: trackingNumber,
          courier_code: carrierCode
        })
      })

      const createData = await createResponse.json()
      console.log('📝 TrackingMore Create:', createData.meta?.code, createData.meta?.message)

      // 200 = creado, 4031 = ya existe (duplicado), 4101 = ya existe
      if (createData.meta?.code === 200 || createData.meta?.code === 4031 || createData.meta?.code === 4101) {
        // 4031 = tracking ya existe, está bien
        await new Promise(resolve => setTimeout(resolve, 2000))

        // Obtener info del tracking
        const getResponse = await fetch(
          `https://api.trackingmore.com/v4/trackings/get?tracking_numbers=${trackingNumber}&courier_code=${carrierCode}`,
          {
            headers: {
              'Accept': 'application/json',
              'Content-Type': 'application/json',
              'Tracking-Api-Key': apiKey
            }
          }
        )

        const getData = await getResponse.json()
        console.log('✅ TrackingMore Get:', getData.meta?.code)

        if (getData.data && getData.data.length > 0) {
          const tracking = getData.data[0]

          // Log completo para debug - mostrar TODO el JSON
          console.log('📦 Tracking completo (FULL):', JSON.stringify(tracking, null, 2))

          const estadoMap: Record<string, string> = {
            'pending': 'pre_alerta',
            'notfound': 'pre_alerta',
            'transit': 'en_transito',
            'pickup': 'en_transito',
            'delivered': 'entregado',
            'undelivered': 'en_transito',
            'exception': 'en_transito',
            'expired': 'en_transito',
            'inforeceived': 'pre_alerta'
          }

          // Función para traducir eventos al español
          const traducirEvento = (texto: string): string => {
            const traducciones: Record<string, string> = {
              'Delivered': 'Entregado',
              'PUDO': 'Punto de recogida',
              'Arrived at': 'Llegó a',
              'Departed': 'Salió de',
              'Delivery Station': 'Centro de distribución',
              'Regional Hub': 'Centro regional',
              'Shipping Label Created': 'Etiqueta de envío creada',
              'In Transit': 'En tránsito',
              'Out for Delivery': 'En ruta de entrega',
              'Package received': 'Paquete recibido',
              'For Delivery Issues & Tracking Support, Contact': 'Para problemas de entrega y soporte, contactar',
              'at': 'al',
              'or': 'o'
            }

            let traducido = texto
            Object.entries(traducciones).forEach(([en, es]) => {
              traducido = traducido.replace(new RegExp(en, 'gi'), es)
            })
            return traducido
          }

          const eventos = tracking.origin_info?.trackinfo?.map((event: any) => {
            const descripcionOriginal = event.tracking_detail || event.StatusDescription || event.Details || 'Actualización'
            return {
              fecha: new Date(event.checkpoint_date || event.Date || event.time || Date.now()),
              descripcion: traducirEvento(descripcionOriginal),
              ubicacion: event.location || event.checkpoint_delivery_status || 'En tránsito'
            }
          }) || []

          // Información adicional de TrackingMore
          const latest_event = tracking.latest_event || ''
          const signed_by = tracking.signed_by || null
          const transit_time = tracking.transit_time || null
          const substatus = tracking.substatus || ''
          const destination_country = tracking.destination_country || tracking.tracking_destination_country || null
          const origin_country = tracking.origin_country || tracking.tracking_origin_country || null

          return {
            trackingNumber,
            carrier: tracking.courier_code || carrier,
            estado: estadoMap[tracking.delivery_status] || 'en_transito',
            ubicacion: eventos[0]?.ubicacion || tracking.destination_city || tracking.destination || latest_event.split(',')[1] || 'En tránsito',
            fechaEstimadaEntrega: tracking.scheduled_delivery_date || tracking.estimated_delivery_date
              ? new Date(tracking.scheduled_delivery_date || tracking.estimated_delivery_date)
              : new Date(Date.now() + 10 * 24 * 60 * 60 * 1000),
            ultimaActualizacion: new Date(tracking.latest_checkpoint_time || tracking.update_at || Date.now()),
            eventos: eventos.reverse(),
            peso: tracking.tracking_weight ? `${tracking.tracking_weight} kg` : tracking.weight || null,
            // Información adicional (si quieres agregarla al modelo después)
            _extra: {
              signed_by,
              transit_time,
              substatus,
              destination_country,
              origin_country,
              latest_event,
              tracking_link: tracking.origin_info?.tracking_link
            }
          }
        }
      }
    }
  } catch (error) {
    console.log('⚠️ TrackingMore error:', error)
  }

  // Fallback: Datos generados basados en el carrier
  const carrierInfo: Record<string, any> = {
    'Amazon': {
      ubicacion: 'Amazon Fulfillment Center - USA',
      dias: 5,
      eventos: [
        { desc: 'Paquete en centro de distribución Amazon', ubicacion: 'Fulfillment Center, USA' },
        { desc: 'Procesando para envío', ubicacion: 'Miami, FL' },
      ]
    },
    'UPS': {
      ubicacion: 'UPS Facility - Miami, FL',
      dias: 7,
      eventos: [
        { desc: 'Llegó a centro de distribución UPS', ubicacion: 'Miami, FL' },
        { desc: 'En tránsito', ubicacion: 'Louisville, KY' },
      ]
    },
    'FedEx': {
      ubicacion: 'FedEx Hub - Memphis, TN',
      dias: 6,
      eventos: [
        { desc: 'Procesado en hub internacional', ubicacion: 'Memphis, TN' },
        { desc: 'En ruta a destino', ubicacion: 'Miami, FL' },
      ]
    },
    'GFS Express': {
      ubicacion: 'GFS Warehouse - Guangzhou, China',
      dias: 15,
      eventos: [
        { desc: 'Paquete recibido en almacén', ubicacion: 'Guangzhou, China' },
        { desc: 'Preparando para envío internacional', ubicacion: 'Guangzhou, China' },
      ]
    },
    'Yanwen': {
      ubicacion: 'Yanwen Logistics - Shanghai, China',
      dias: 20,
      eventos: [
        { desc: 'Paquete procesado', ubicacion: 'Shanghai, China' },
        { desc: 'En preparación para vuelo internacional', ubicacion: 'Shanghai, China' },
      ]
    },
    'Internacional': {
      ubicacion: 'En tránsito internacional',
      dias: 12,
      eventos: [
        { desc: 'Paquete en tránsito', ubicacion: 'Origen' },
        { desc: 'Procesado para envío', ubicacion: 'Hub Internacional' },
      ]
    }
  }

  const info = carrierInfo[carrier] || carrierInfo['Internacional']
  const ahora = Date.now()

  return {
    trackingNumber,
    carrier,
    estado: 'en_transito',
    ubicacion: info.ubicacion,
    fechaEstimadaEntrega: new Date(ahora + info.dias * 24 * 60 * 60 * 1000),
    ultimaActualizacion: new Date(),
    eventos: info.eventos.map((e: any, i: number) => ({
      fecha: new Date(ahora - (i + 1) * 24 * 60 * 60 * 1000),
      descripcion: e.desc,
      ubicacion: e.ubicacion
    }))
  }
}

export function getTrackingUrl(trackingNumber: string, carrier: string): string {
  const cleaned = trackingNumber.replace(/\s+/g, '')

  const urls: Record<string, string> = {
    'Amazon': `https://track.amazon.com/tracking/${cleaned}`,
    'UPS': `https://www.ups.com/track?tracknum=${cleaned}`,
    'FedEx': `https://www.fedex.com/fedextrack/?trknbr=${cleaned}`,
    'USPS': `https://tools.usps.com/go/TrackConfirmAction?tLabels=${cleaned}`,
    'DHL': `https://www.dhl.com/en/express/tracking.html?AWB=${cleaned}`,
    'GFS Express': `https://track.gfsxpress.com/`,
    'Yanwen': `http://www.yw56.com.cn/en/queryTrackInfo.do?trackNumber=${cleaned}`
  }

  return urls[carrier] || `https://www.google.com/search?q=track+${cleaned}`
}
