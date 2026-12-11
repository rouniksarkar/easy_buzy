import Header from '@/src/components/client/Header'
import HeroSection from '@/src/components/client/HeroSectiom'
import Home from '@/src/components/client/Home'
import React from 'react'

const page = () => {
  return (
    <div>
      <Header/>
      <HeroSection/>
      <Home/>
      <div className='text-white'>
        holo??
      </div>
    </div>
  )
}

export default page