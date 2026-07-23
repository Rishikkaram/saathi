import { useState, useEffect } from 'react'
import { useAuth } from './AuthContext'
import { supabase } from './supabaseClient'

// Returns { babyBorn, loading } — checks baby_info once per mount.
export function useBabyBorn() {
  const { user } = useAuth()
  const [babyBorn, setBabyBorn] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function checkBabyBorn() {
      if (!user) {
        setLoading(false)
        return
      }

      const { data } = await supabase
        .from('baby_info')
        .select('baby_birth_date')
        .eq('user_id', user.id)
        .maybeSingle()

      setBabyBorn(!!data?.baby_birth_date)
      setLoading(false)
    }

    checkBabyBorn()
  }, [user])

  return { babyBorn, loading }
}