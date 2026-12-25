// เก็บ URL ของโปรเจกต์ Supabase
const supabaseUrl = 'https://jeyvveczbqjuomrdpvgw.supabase.co'
// เก็บ publishable key สำหรับการเชื่อมต่อจากหน้าเว็บ
const supabasePublishableKey = 'sb_publishable_yL3L-JBM0lRf3cqFoNfzzA_TA1gap3j'

// สร้าง Supabase client เพื่อใช้เรียกฐานข้อมูล
const supabaseClient = window.supabase.createClient(
  // ส่ง URL ของโปรเจกต์ให้ createClient
  supabaseUrl,
  // ส่ง publishable key ให้ createClient
  supabasePublishableKey
// จบการเรียก createClient
)

// แสดงข้อความใน Console เพื่อช่วยตรวจสอบการเริ่มต้น
console.log('เตรียม Supabase client แล้ว')



// ค้นหาองค์ประกอบ HTML ที่ใช้แสดงห้องและตัวกรอง
const roomList = document.querySelector('#room-list')
const floorSelect = document.querySelector('#floor')
const typeSelect = document.querySelector('#room-type')
const budgetSelect = document.querySelector('#budget')
const searchButton = document.querySelector('#search-button')

// เก็บข้อมูลห้องพักที่โหลดจาก Supabase
let allRooms = []

// โหลดห้องพักที่มีสถานะว่าง
async function loadRooms() {
  const { data, error } = await supabaseClient
    .from('rooms')
    .select('title, floor, rent, area, room_type, amenities, image_url')
    .eq('status', 'available')
    .order('rent')

  // แจ้งเมื่อโหลดข้อมูลไม่สำเร็จ
  if (error) {
    roomList.textContent = 'โหลดรายการห้องพักไม่ได้'
    console.error(error)
    return
  }

  allRooms = data
  fillFilters()
  renderRooms(allRooms)
}

// เติมตัวเลือกประเภทห้องโดยตัดค่าซ้ำ
function fillFilters() {
  const types = [
    ...new Set(allRooms.map(room => room.room_type).filter(Boolean))
  ]

  typeSelect.replaceChildren(new Option('ทุกประเภท', ''))

  for (const type of types) {
    typeSelect.add(new Option(type, type))
  }
}

// สร้างการ์ดห้องพัก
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
      room.floor != null ? `ชั้น ${room.floor}` : '',
      room.room_type,
      ...(room.amenities || [])
    ].filter(Boolean).join(', ')

    const detailButton = document.createElement('button')
    detailButton.type = 'button'
    detailButton.className = 'detail-button'
    detailButton.textContent = 'ดูรายละเอียด →'

    // เปิดรายละเอียดเมื่อคลิกการ์ด
    card.addEventListener('click', () => {
      openRoomDetails(room)
    })

    card.append(image, title, price, details, detailButton)
    roomList.append(card)
  }
}

// กรองห้องตามชั้น ประเภท และงบประมาณ
searchButton.addEventListener('click', () => {
  const floor = floorSelect.value
  const type = typeSelect.value
  const budget = budgetSelect.value

  const filteredRooms = allRooms.filter(room => {
    return (!floor || Number(room.floor) === Number(floor))
      && (!type || room.room_type === type)
      && (!budget || Number(room.rent) <= Number(budget))
  })

  renderRooms(filteredRooms)
})

// จัดการหน้าต่างรายละเอียด
const detailDialog = document.querySelector('#room-detail-dialog')
const detailClose = document.querySelector('#detail-close')

function openRoomDetails(room) {
  document.querySelector('#detail-image').src =
    room.image_url || 'images/room.jpg'

  document.querySelector('#detail-title').textContent = room.title

  document.querySelector('#detail-price').textContent =
    `ราคา ${Number(room.rent).toLocaleString('th-TH')} บาท / เดือน`

  document.querySelector('#detail-info').textContent = [
    room.floor != null ? `ชั้น ${room.floor}` : '',
    room.room_type,
    ...(room.amenities || [])
  ].filter(Boolean).join(' · ')

  detailDialog.showModal()
}

// ปิดหน้าต่างรายละเอียด
detailClose.addEventListener('click', () => {
  detailDialog.close()
})

// เริ่มโหลดห้องพัก
loadRooms()
