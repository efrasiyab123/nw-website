/** Veri henüz yoksa: kapak fotoğrafı üzerinde "… hazırlanıyor" yazısı. */
export default function Preparing({ cover, label, icon }) {
  return (
    <div className="nw-hl-preparing">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img alt={label} src={cover || "/images/office-storefront.png"} width={812} height={457} loading="lazy" />
      <div className="nw-hl-preparing-overlay">
        {icon ? <span className={`icon ${icon}`} /> : null}
        <span className="nw-hl-preparing-text">{label}</span>
      </div>
    </div>
  );
}
