import { useState, useCallback } from 'react'

function readLS(key, fallback) {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch { return fallback }
}

function writeLS(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)) } catch {}
}

function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7)
}

const TODAY = () => {
  const d = new Date(); d.setHours(0,0,0,0); return d
}

export function useStore() {
  const [items, setItemsState] = useState(() => readLS('fb_items', []))
  const [settings, setSettingsState] = useState(() => readLS('fb_settings', { reminderDays: 1, user: null }))
  const [groupMembers, setGroupState] = useState(() => readLS('fb_group', []))

  const setItems = useCallback(updater => {
    setItemsState(prev => {
      const next = typeof updater === 'function' ? updater(prev) : updater
      writeLS('fb_items', next)
      return next
    })
  }, [])

  const setSettings = useCallback(updater => {
    setSettingsState(prev => {
      const next = typeof updater === 'function' ? updater(prev) : updater
      writeLS('fb_settings', next)
      return next
    })
  }, [])

  const setGroup = useCallback(updater => {
    setGroupState(prev => {
      const next = typeof updater === 'function' ? updater(prev) : updater
      writeLS('fb_group', next)
      return next
    })
  }, [])

  // ── Items ──
  const addItem = useCallback(item => {
    const newItem = { ...item, id: uid(), addedAt: new Date().toISOString().slice(0,10) }
    setItems(prev => [newItem, ...prev])
    return newItem
  }, [setItems])

  const addItems = useCallback(list => {
    const withIds = list.map(item => ({
      ...item, id: uid(), addedAt: new Date().toISOString().slice(0,10)
    }))
    setItems(prev => [...withIds, ...prev])
  }, [setItems])

  const removeItem = useCallback(id => {
    setItems(prev => prev.filter(i => i.id !== id))
  }, [setItems])

  const updateItem = useCallback((id, patch) => {
    setItems(prev => prev.map(i => i.id === id ? { ...i, ...patch } : i))
  }, [setItems])

  // ── Auth ──
  const login = useCallback(user => {
    setSettings(prev => ({ ...prev, user }))
  }, [setSettings])

  const logout = useCallback(() => {
    setSettings(prev => ({ ...prev, user: null }))
  }, [setSettings])

  const updateReminderDays = useCallback(days => {
    setSettings(prev => ({ ...prev, reminderDays: Number(days) }))
  }, [setSettings])

  // ── Group ──
  const addMember = useCallback(member => {
    if (groupMembers.length >= 5) return false
    setGroup(prev => [...prev, { ...member, id: uid() }])
    return true
  }, [groupMembers.length, setGroup])

  const removeMember = useCallback(id => {
    setGroup(prev => prev.filter(m => m.id !== id))
  }, [setGroup])

  // ── Computed ──
  const getDaysLeft = (expiryDate) => {
    const exp = new Date(expiryDate); exp.setHours(0,0,0,0)
    return Math.round((exp - TODAY()) / 86400000)
  }

  const expiringItems = items.filter(item => {
    const d = getDaysLeft(item.expiryDate)
    return d >= 0 && d <= settings.reminderDays
  })

  const expiredItems = items.filter(item => getDaysLeft(item.expiryDate) < 0)

  const freshItems = items.filter(item => getDaysLeft(item.expiryDate) > settings.reminderDays)

  return {
    items, settings, groupMembers,
    addItem, addItems, removeItem, updateItem,
    login, logout, updateReminderDays,
    addMember, removeMember,
    expiringItems, expiredItems, freshItems,
    getDaysLeft,
  }
}
