interface WrapperProps {
  children: React.ReactNode,
  className?: string
}

export default function Wrapper({ children, className }: WrapperProps) {
  return (
    <div className={`container mx-auto ${className ?? ""}`}>
      {children}
    </ div>
  )
}
