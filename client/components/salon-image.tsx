"use client";

import Image, { type ImageProps } from "next/image";
import { useState } from "react";

const fallbackImage = "/images/salon-image-fallback.svg";

export function SalonImage(props: ImageProps) {
  const [hasError, setHasError] = useState(false);
  const { alt, ...imageProps } = props;

  return (
    <Image
      {...imageProps}
      alt={alt}
      src={hasError ? fallbackImage : props.src}
      onError={() => setHasError(true)}
    />
  );
}
