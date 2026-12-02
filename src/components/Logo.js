"use client";

import Image from 'next/image';
import Link from 'next/link';
import { motion } from 'framer-motion';

const Logo = ({ responsive = false }) => {
  return (
    <div className="logo-container relative z-[1001]">
      <Link href="/" className="cursor-pointer block">
        <motion.div
          whileHover={{
            rotate: [0, -8, 8, -6, 6, -3, 3, 0],
            scale: [1, 1.08, 1.04, 1.1, 1.05, 1.08, 1.02, 1],
            y: [0, -4, 0, -3, 0, -2, 0, 0],
          }}
          transition={{ duration: 0.8, ease: 'easeInOut' }}
          className="inline-block"
        >
          <Image
            src="/images/logo.png"
            alt="Aone Logo"
            // The real file is a square 500x500 PNG -- these props exist only
            // to describe its intrinsic aspect ratio for Next's layout math,
            // not the displayed size (CSS does that below). They used to say
            // 200x120, which doesn't match the actual file; Next's dev-mode
            // warning compares the final *rendered* pixel size against these
            // props, and that mismatched ratio only showed up as a false
            // "width or height modified but not the other" warning at the one
            // breakpoint (md:h-[120px]) where the rendered height happened to
            // equal the declared height exactly, making the now-wrong width
            // the outlier.
            height={120}
            width={120}
            priority
            {...(responsive
              ? {
                  className: 'logo-img h-14 sm:h-16 md:h-[120px] w-auto block',
                }
              : {
                  className: 'logo-img',
                  style: { height: '120px', width: 'auto', display: 'block' },
                })}
          />
        </motion.div>
      </Link>
    </div>
  );
};

export default Logo;
