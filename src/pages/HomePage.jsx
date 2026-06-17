import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { daysRemaining } from '../lib/utils'
import Hero from '../components/Hero'
import IntakeSection from '../components/IntakeSection'
import MessageWall from '../components/MessageWall'
import PhotoGrid from '../components/PhotoGrid'
import ShareSection from '../components/ShareSection'
import Footer from '../components/Footer'

export default function HomePage() {
  const [deadline, setDeadline] = useState(null)

  useEffect(() => {
    supabase
      .from('site_config')
      .select('value')
      .eq('key', 'collection_deadline')
      .maybeSingle()
      .then(({ data }) => {
        if (data?.value) setDeadline(data.value)
      })
  }, [])

  const days = daysRemaining(deadline)
  const closed = days !== null && days === 0

  return (
    <>
      <Hero deadline={deadline} />
      <IntakeSection closed={closed} />
      <MessageWall />
      <PhotoGrid />
      <ShareSection deadline={deadline} />
      <Footer />
    </>
  )
}
