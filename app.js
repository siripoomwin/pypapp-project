const supabaseUrl = 'NEXT_PUBLIC_SUPABASE_URL=https://jeyvveczbqjuomrdpvgw.supabase.co
'
const supabasePublishableKey = 'NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_yL3L-JBM0lRf3cqFoNfzzA_TA1gap3j่'

const supabaseClient = window.supabase.createClient(
  supabaseUrl,
  supabasePublishableKey
)

console.log('เตรียม Supabase client แล้ว')



const roomList = document.querySelector('#room-list')

async function loadRooms() {
  const { data, error } = await supabaseClient
    .from('rooms')
    .select('title, building, floor, rent, area, room_type, amenities, image_url')
    .eq('status', 'available')
    .order('rent')

  if (error) {
    roomList.textContent = 'โหลดรายการห้องพักไม่ได้'
    console.error(error)
    return
  }

  roomList.replaceChildren()

  if (data.length === 0) {
    roomList.textContent = 'ยังไม่มีห้องพัก'
    return
  }

  for (const room of data) {
    const card = document.createElement('article')
    card.className = 'room-card'

    const image = document.createElement('img')
    image.src = room.image_url || 'images/room.jpg'
    image.alt = room.title

    const title = document.createElement('h3')
    title.textContent = room.title

    const price = document.createElement('p')
    price.textContent =
      `ราคา ${Number(room.rent).toLocaleString('th-TH')} บาท / เดือน`

    const details = document.createElement('p')
    details.textContent = [
      room.building,
      room.room_type,
      ...(room.amenities || [])
    ].filter(Boolean).join(', ')

    card.append(image, title, price, details)
    roomList.append(card)
  }
}

loadRooms()