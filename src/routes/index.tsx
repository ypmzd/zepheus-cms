import { createFileRoute } from '@tanstack/react-router'
import { PortalApp } from '../components/portal/PortalApp'

export const Route = createFileRoute('/')({
  component: HomePage,
})

function HomePage() {
  return <PortalApp />
}
