const supabaseUrl = 'https://jeyvveczbqjuomrdpvgw.supabase.co'
const supabasePublishableKey = 'sb_publishable_yL3L-JBM0lRf3cqFoNfzzA_TA1gap3j'

const supabaseClient = window.supabase.createClient(
  supabaseUrl,
  supabasePublishableKey
)

console.log('เตรียม Supabase client แล้ว')



const roomList = document.querySelector('#room-list')
const buildingSelect = document.querySelector('#building')
const typeSelect = document.querySelector('#room-type')
const budgetSelect = document.querySelector('#budget')
const searchButton = document.querySelector('#search-button')

let allRooms = []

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

  allRooms = data
  fillFilters()
  renderRooms(allRooms)
}

function fillFilters() {
  const buildings = [...new Set(allRooms.map(room => room.building).filter(Boolean))]
  const types = [...new Set(allRooms.map(room => room.room_type).filter(Boolean))]

  for (const building of buildings) {
    buildingSelect.add(new Option(building, building))
  }

  for (const type of types) {
    typeSelect.add(new Option(type, type))
  }
}

function renderRooms(rooms) {
  roomList.replaceChildren()

  if (rooms.length === 0) {
    roomList.textContent = 'ไม่พบห้องพักที่ตรงกับเงื่อนไข'
    return
  }

  for (const room of rooms) {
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

    const detailButton = document.createElement('button')
    detailButton.type = 'button'
    detailButton.className = 'detail-button'
    detailButton.textContent = 'ดูรายละเอียด →'

    card.addEventListener('click', () => {
      openRoomDetails(room)
})

    card.append(image, title, price, details, detailButton)
    roomList.append(card)
  }
}

searchButton.addEventListener('click', () => {
  const building = buildingSelect.value
  const type = typeSelect.value
  const budget = budgetSelect.value

  const filteredRooms = allRooms.filter(room => {
    return (!building || room.building === building)
      && (!type || room.room_type === type)
      && (!budget || Number(room.rent) <= Number(budget))
  })

  renderRooms(filteredRooms)
})
const detailDialog = document.querySelector('#room-detail-dialog')
const detailClose = document.querySelector('#detail-close')

function openRoomDetails(room) {
  document.querySelector('#detail-image').src =
    room.image_url || 'images/room.jpg'

  document.querySelector('#detail-title').textContent = room.title

  document.querySelector('#detail-price').textContent =
    `ราคา ${Number(room.rent).toLocaleString('th-TH')} บาท / เดือน`

  document.querySelector('#detail-info').textContent = [
    room.building,
    room.floor != null ? `ชั้น ${room.floor}` : '',
    room.room_type,
    ...(room.amenities || [])
  ].filter(Boolean).join(' · ')

  detailDialog.showModal()
}

detailClose.addEventListener('click', () => {
  detailDialog.close()
})
loadRooms()