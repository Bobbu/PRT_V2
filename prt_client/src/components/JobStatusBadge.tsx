import { Badge } from '@/components/ui/badge'
import { Job } from '@/types/job'

interface JobStatusBadgeProps {
  status: Job['status']
}

export function JobStatusBadge({ status }: JobStatusBadgeProps) {
  const getStatusConfig = (status: Job['status']) => {
    switch (status) {
      case 'PENDING_APPROVAL':
        return {
          variant: 'warning' as const,
          label: 'Pending Approval'
        }
      case 'IN_PRODUCTION':
        return {
          variant: 'default' as const,
          label: 'In Production'
        }
      case 'COMPLETED':
        return {
          variant: 'success' as const,
          label: 'Completed'
        }
      default:
        return {
          variant: 'secondary' as const,
          label: 'Unknown'
        }
    }
  }

  const config = getStatusConfig(status)

  return (
    <Badge variant={config.variant}>
      {config.label}
    </Badge>
  )
}