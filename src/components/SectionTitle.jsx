export default function SectionTitle({ children, subtitle }) {
  return (
    <div className="text-center mb-10">
      <h2 className="font-display font-bold text-3xl md:text-4xl uppercase tracking-widest2 text-navy">
        {children}
      </h2>
      {subtitle && (
        <p className="mt-2 font-body text-ink/70 text-base">{subtitle}</p>
      )}
    </div>
  )
}
