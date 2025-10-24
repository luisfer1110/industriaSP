"use client"
import { useEffect, useState } from 'react'
import api from '@/lib/axios'
import { getMonitoringSocket } from '@/lib/socket'

type Metrics = {
  productos: number
  categorias: number
  pedidos: number
  cotizaciones: number
  inventarioTotal: number
}

type FeedEvent = {
  ts: string
  type: string
  payload: unknown
}

export default function DashboardPage() {
  const [metrics, setMetrics] = useState<Metrics | null>(null)
  const [feed, setFeed] = useState<FeedEvent[]>([])
  const [wsConnected, setWsConnected] = useState<boolean>(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    // Cargar métricas protegidas
    api
      .get<Metrics>('/monitoring/metrics')
      .then((res) => setMetrics(res.data))
      .catch((err: unknown) => {
        const axiosMessage = (err as AxiosErrorLike).response?.data?.message
        const message = Array.isArray(axiosMessage)
          ? axiosMessage[0]
          : axiosMessage ?? (err instanceof Error ? err.message : 'Error cargando métricas')
        setError(message)
      })

    // Conectar socket
    const socket = getMonitoringSocket()
    const onConnect = () => setWsConnected(true)
    const onDisconnect = () => setWsConnected(false)
    socket.on('connect', onConnect)
    socket.on('disconnect', onDisconnect)

    const events = [
      'producto:created',
      'producto:updated',
      'producto:deleted',
      'pedido:created',
      'pedido:estado',
      'pedido:deleted',
      'reporte:created',
      'reporte:updated',
      'reporte:deleted',
      'categoria:created',
      'categoria:updated',
      'categoria:deleted',
      'cotizacion:created',
      'cotizacion:updated',
      'cotizacion:deleted',
    ]

    for (const ev of events) {
      socket.on(ev, (payload: unknown) => {
        setFeed((prev) => [{ ts: new Date().toISOString(), type: ev, payload }, ...prev].slice(0, 20))
        if (ev === 'cotizacion:created') {
          setMetrics((m) => (m ? { ...m, cotizaciones: (m.cotizaciones ?? 0) + 1 } : m))
        } else if (ev === 'cotizacion:deleted') {
          setMetrics((m) => (m ? { ...m, cotizaciones: Math.max(0, (m.cotizaciones ?? 0) - 1) } : m))
        }
      })
    }

    return () => {
      socket.off('connect', onConnect)
      socket.off('disconnect', onDisconnect)
      for (const ev of events) socket.off(ev)
      socket.disconnect()
    }
  }, [])

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-semibold">Panel de Control</h2>
        <span className={`text-sm px-2 py-1 rounded ${wsConnected ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
          WS {wsConnected ? 'Conectado' : 'Desconectado'}
        </span>
      </div>

      {error && <div className="text-red-600 text-sm">{error}</div>}

      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <MetricCard title="Productos" value={metrics?.productos ?? 0} />
        <MetricCard title="Categorías" value={metrics?.categorias ?? 0} />
        <MetricCard title="Pedidos" value={metrics?.pedidos ?? 0} />
        <MetricCard title="Cotizaciones" value={metrics?.cotizaciones ?? 0} />
        <MetricCard title="Inventario total" value={metrics?.inventarioTotal ?? 0} />
      </div>

      <div className="rounded-lg border border-gray-200 dark:border-gray-800 p-4">
        <h3 className="font-medium mb-2">Actividad en tiempo real</h3>
        {feed.length === 0 ? (
          <p className="text-sm text-gray-500">Sin eventos aún.</p>
        ) : (
          <ul className="space-y-2">
            {feed.map((ev, idx) => (
              <li key={idx} className="text-sm">
                <span className="font-semibold">[{new Date(ev.ts).toLocaleTimeString()}] {ev.type}</span>: {shortJson(ev.payload)}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}

function MetricCard({ title, value }: { title: string; value: number }) {
  return (
    <div className="rounded-lg border border-gray-200 dark:border-gray-800 p-4">
      <h3 className="font-medium">{title}</h3>
      <p className="text-3xl font-bold mt-2">{value}</p>
    </div>
  )
}

function shortJson(obj: unknown) {
  try {
    const str = JSON.stringify(obj)
    return str.length > 140 ? str.substring(0, 140) + '…' : str
  } catch {
    return '[obj]'
  }
}

// Narrow Axios-like error shape to safely read response.data.message without using `any`
type AxiosErrorLike = {
  response?: {
    data?: {
      message?: unknown
    }
  }
  message?: string
}