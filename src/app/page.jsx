import HomeSections from '@/components/HomeSections'
import JsonLd from '@/components/JsonLd'
import { pageMeta, faqJsonLd, homeFaqs } from '@/lib/seo'

export const metadata = pageMeta({
  title: 'खाटू श्याम जी | Khatu Shyam Ji — Prasad, Swamani, Darshan',
  description: 'Explore Khatu Shyam Ji Prasad, Swamani booking online and Darshan details. Get complete information about Baba Shyam's offerings, seva and devotional services.',
  path: '/',
  keywords: [
    'खाटू श्याम जी',
    'Khatu Shyam Ji',
    'khatu shyam swamani',
    'khatu shyam ji bhandara booking;',
    'khatu shyam online booking',
    'khatu shyam bhandara seva',
    'khatu shyam bhog booking online',
    'khatu shyam swamani prasad booking',
    'khatu shyam swamani booking online',
    'khatu shyam swamani online booking',
    'khatu shyam swamani price',
    'khatu shyam ji swamani bhog booking',
    'khatu shyam ji special bhog',
    'khatu shyam ji arji booking',
    'khatu shyam arji online',
    'khatu shyam prasad home delivery',
    'khatu shyam 56 bhog booking',
    'khatu shyam chappan bhog online',
    'khatu shyam churma prasad online',
    'khatu shyam laddu prasad online',
    'khatu shyam dham',
    'khatu shyam ji',
    'दर्शन समय',
    'Khatu Shyam darshan timing',
    'स्वामणी भोग बुकिंग',
    'swamani bhog booking',
    'प्रसाद बुकिंग',
    'prasad booking',
    'फाल्गुन मेला 2027',
    'Falgun Mela',
    'खाटू श्याम कैसे पहुंचें',
    'online booking Khatu Shyam',
  ],
})

export default function HomePage() {
  return (
    <>
      <JsonLd data={faqJsonLd(homeFaqs)} />
      <HomeSections />
    </>
  )
}
