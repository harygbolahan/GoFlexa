import { Modal as AntModal } from "antd"

interface ModalProps {
  open: boolean
  onClose: () => void
  width?: number | string
  children: React.ReactNode
  maskClosable?: boolean
  /** Extra style for the white card (radius, border, padding…). */
  contentStyle?: React.CSSProperties
  className?: string
}

/** Centered Ant Design modal with an unpadded body (callers supply padding). */
export function Modal({
  open,
  onClose,
  width = 520,
  children,
  maskClosable = true,
  contentStyle,
  className,
}: ModalProps) {
  return (
    <AntModal
      open={open}
      onCancel={onClose}
      centered
      footer={null}
      closable={false}
      width={width}
      maskClosable={maskClosable}
      destroyOnHidden
      className={className}
      styles={{
        content: {
          background: "hsl(var(--background))",
          padding: 0,
          borderRadius: 24,
          overflow: "hidden",
          border: "1px solid hsl(var(--border-light))",
          ...contentStyle,
        },
      }}
    >
      {children}
    </AntModal>
  )
}
