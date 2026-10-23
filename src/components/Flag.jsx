import cambodia from "../assets/icons/cambodia-flag.svg";
import japan from "../assets/icons/japan-flag.svg";
import uk from "../assets/icons/uk-flag.svg";

// language code -> flag image
const FLAGS = { km: cambodia, ja: japan, en: uk };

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
