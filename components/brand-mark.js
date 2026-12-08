import Image from "next/image";

export function BrandMark() {
  return (
    <Image
      className="brand-mark"
      src="/opensky-os.svg"
      width={50}
      height={50}
      alt=""
      unoptimized
    />
  );
}

export function BrandWordmark() {
  return (
    <span className="brand-wordmark">
      Open<span>Sky</span>
    </span>
  );
}
