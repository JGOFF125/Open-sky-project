import Image from "next/image";

export function BrandMark() {
  return (
    <Image
      className="brand-mark"
      src="/opensky-mark.svg"
      width={50}
      height={50}
      alt=""
      unoptimized
    />
  );
}
