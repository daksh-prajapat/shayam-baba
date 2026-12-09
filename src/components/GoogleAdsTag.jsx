'use client'

import Script from 'next/script'
import { usePathname } from 'next/navigation'
import { GOOGLE_ADS_ID } from '@/lib/googleAds'

export default function GoogleAdsTag() {
  const pathname = usePathname()
  if (!GOOGLE_ADS_ID) return null
  if (pathname?.startsWith('/admin')) return null

  return (
    <>
      <!-- Google tag (gtag.js) -->
<script async src="https://www.googletagmanager.com/gtag/js?id=AW-18532838738">
</script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());

  gtag('config', 'AW-18532838738');
</script>
    </>
  )
}
