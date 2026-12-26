// language code -> flag image
const FLAGS = {
  km: "/icons/cambodia-flag.svg",
  ja: "/icons/japan-flag.svg",
  en: "/icons/uk-flag.svg",
};

export default function Flag({ code, size = 32, className = "" }) {
  return (
    <img
      src={FLAGS[code]}
      alt=""
      width={size}
      height={size}
      draggable={false}
      className={`shrink-0 rounded-full object-cover ${className}`}
      style={{ width: size, height: size }}
    />
  );
}
