import { Popover as AntPopover } from "antd"

interface PopoverProps {
  /** Element that toggles the popover (rendered inside the wrapper). */
  children: React.ReactNode
  content: React.ReactNode
  /** `bottom` centres under the trigger, `bottomRight` right-aligns to it. */
  placement?: "bottom" | "bottomRight"
  className?: string
  open?: boolean
  onOpenChange?: (open: boolean) => void
}

/** Click-triggered Ant Design popover, as used by the original header. */
export function Popover({
  children,
  content,
  placement = "bottomRight",
  className = "relative cursor-pointer",
  open,
  onOpenChange,
}: PopoverProps) {
  return (
    <AntPopover
      trigger="click"
      placement={placement}
      content={content}
      open={open}
      onOpenChange={onOpenChange}
    >
      <div className={className}>{children}</div>
    </AntPopover>
  )
}
