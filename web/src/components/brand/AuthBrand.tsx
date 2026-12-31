/* Legacy minimal-page brand row: <a class="brand"><img src=/tiralta-logo.svg/><span>TIRALTA</span></a> */
import React from 'react';
import Link from 'next/link';

export function AuthBrand() {
  return (
    <Link className="brand" href="/">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img alt="TIRALTA" src="/tiralta-logo.svg" />
      <span>TIRALTA</span>
    </Link>
  );
}
