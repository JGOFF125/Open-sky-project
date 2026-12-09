import Image from "next/image";

export function BrandMark() {
  return (
    <Image
      className="brand-mark"
      src="/opensky-os.svg"
      width={64}
      height={33}
      alt=""
      unoptimized
    />
  );
}
