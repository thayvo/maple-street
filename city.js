// Every row represents a different employee and a short, graded form.
// Format: name | sign | role | dialogue | English field=accepted answers.
const scenes = [
["Maple Mall","Trung tâm thương mại",[
"Lily|STYLE|Bán quần áo|The blue shirt comes in small, medium and large. Your order says M. Please write the full size and color.|Size=medium|Color=blue",
"Noah|SNEAKERS|Giày thể thao|Ask me the price of these shoes. Start with How much and use these shoes.|Your question=how much are these shoes/how much do these shoes cost",
"Ava|CHECKOUT|Thu ngân|This jacket costs $80. Today you get 25% off. No sales tax today. Enter both amounts in dollars.|Discount=20/$20/20.00/$20.00|Amount due=60/$60/60.00/$60.00",
"Ethan|RETURNS|Đổi hàng|Order MS42 is for a green shirt. The customer wants an exchange because it is too small. Complete the return slip.|Order ID=MS42|Request=exchange/an exchange|Reason=too small/it is too small/it's too small"
]],
["BrightWorks","Công ty công nghệ",[
"Olivia|RECEPTION|Lễ tân|Please prepare a visitor pass for Jordan Lee. Jordan is here to see the sales team on the third floor.|Last name=Lee|Department=sales/sales team|Floor=3/third/3rd",
"Ben|PEOPLE|Nhân sự|Our new employee is Taylor Chen. Taylor works in Marketing and starts on Monday. Please make an ID card.|Full name=Taylor Chen|Department=Marketing|Start day=Monday",
"Zoe|IT DESK|Hỗ trợ IT|A printer in Room B12 is offline. Open a support ticket. Use single words for the device and status.|Device=printer|Room=B12|Status=offline",
"Henry|BOARDROOM|Quản lý|The Tuesday meeting has moved from 9:00 to 10:30 in Room A. Confirm the updated booking.|Day=Tuesday|New time=10:30/10:30 am/10.30|Room=A/Room A"
]],
["Oak College","Đại học",[
"Grace|ADMISSIONS|Tuyển sinh|Registration closes on Friday. The application fee is thirty dollars. Fill in the reminder.|Deadline day=Friday|Fee in dollars=30/$30",
"Lucas|LIBRARY|Thủ thư|You may borrow four books for two weeks. Enter the maximum number and the duration in days.|Books=4/four|Days=14/fourteen",
"Ruby|STUDENT HUB|Cố vấn học tập|History is optional but math is compulsory. Which subject must you take?|Required subject=math/mathematics/maths",
"James|LECTURES|Giảng viên|Choose the correct preposition. There was an increase ___ 15 students in the class.|Preposition=of"
]],
["Pine Clinic","Phòng khám",[
"Leah|FRONT DESK|Lễ tân|Morgan Hill has a dental appointment at 2 pm on Thursday. Find the booking.|Surname=Hill|Day=Thursday|Time=2 pm/2pm/14:00/2:00 pm",
"Leo|DENTAL|Trợ lý nha khoa|The dentist is on the second floor, opposite the elevator. Complete the directions.|Floor=2/2nd/second|Opposite the …=elevator/lift",
"Rose|PHARMACY|Dược sĩ|Our store opens at eight and closes at six in the evening. Enter the closing time in 24-hour format.|Closing time=18:00/1800",
"Finn|WELLNESS|Điều phối viên|The survey compares active and sedentary lifestyles. Which adjective describes spending a lot of time sitting?|Adjective=sedentary"
]],
["Bay Airport","Sân bay",[
"Emily|CHECK-IN|Làm thủ tục|Flight MB204 to Seattle leaves from Terminal 2. Copy the flight details.|Flight=MB204|Destination=Seattle|Terminal=2/two",
"Wyatt|BAG DROP|Hành lý|Two bags weigh 12 kg and 9 kg. Your allowance is 23 kg. How much is left?|Kilograms left=2/two/2 kg",
"Freya|GATE 12|Cửa lên máy bay|Boarding has moved from Gate 12 to Gate 18 at 15:40. Update the display.|Gate=18/gate 18|Boarding time=15:40/1540/3:40 pm",
"Jack|ARRIVALS|Đồ thất lạc|A traveler left a black suitcase on the shuttle. Record the lost item.|Color=black|Item=suitcase|Location=shuttle/the shuttle"
]],
["Lake Hotel","Khách sạn",[
"Nora|RESERVATIONS|Đặt phòng|Please reserve a double room for Casey Bell for three nights, starting Friday.|Surname=Bell|Room type=double/double room|Nights=3/three|Arrival day=Friday",
"Owen|CONCIERGE|Hướng dẫn viên|Breakfast is served in the garden from seven to ten. Where should guests go?|Location=garden/the garden",
"Maya|HOUSEKEEPING|Buồng phòng|Room 308 needs two extra towels. Fill in the request.|Room=308|Quantity=2/two|Item=towels/extra towels",
"Luke|BILLING|Kế toán|Two nights at $90 each and a single $12 breakfast. Nothing else is due. Give me the total.|Total in dollars=192/$192/192.00"
]],
["Fresh Market","Siêu thị",[
"Clara|PRODUCE|Rau quả|Oranges cost $3 per pound. Enter the cost of four pounds.|Cost in dollars=12/$12/12.00",
"Adam|BAKERY|Thợ bánh|We have whole wheat bread and white bread. The customer requests the latter. Which one?|Order=white bread/white",
"Jade|DAIRY|Sữa và chế phẩm|Order six cartons of milk and three tubs of yogurt. How many items are there altogether?|Total items=9/nine",
"Ryan|DELIVERY|Giao hàng|Deliver to 24 Cedar Lane, apartment 5, on Sunday. Complete the dispatch form.|Street address=24 Cedar Lane|Apartment=5/five|Day=Sunday"
]],
["River Bank","Khu tài chính",[
"Ellie|TELLER|Giao dịch viên|The balance rose from $200 to $260. Complete the sentence. It increased ___ $60.|Preposition=by",
"Dylan|SAVINGS|Tiết kiệm|A deposit rose from $80 to $100. What is the percentage increase?|Percentage=25/25%/25 percent",
"Isla|RESEARCH|Phân tích|Costs fell from 50 to 40 and stayed at 40. Fill in the missing adjective starting with s. They remained ___ afterwards.|Adjective=stable/steady",
"Alex|REPORTS|Báo cáo|Sales accounted ___ 40% of revenue. Fill in the missing preposition.|Preposition=for"
]],
["Willow Woods","Công viên thiên nhiên",[
"Aria|TRAILS|Kiểm lâm|The lake trail is 5 miles long. You have walked 2 miles. How many miles remain?|Miles=3/three",
"Eli|WILDLIFE|Sinh thái|Complete the sentence with a word starting with h. A forest is a natural ___ for many species.|Word=habitat",
"Lucy|RECYCLING|Tái chế|Use the green bin for glass and the blue bin for paper. Where do newspapers go?|Bin color=blue/blue bin",
"George|GARDEN|Người làm vườn|The workshop on native plants starts on Saturday at noon. Add it to the calendar.|Day=Saturday|Time=noon/12:00/12 pm/12:00 pm"
]],
["Discovery Hall","Bảo tàng khoa học",[
"Hazel|EXHIBITS|Bán vé|The museum is free for children. Adult tickets are $8. Find the price for two adults and one child.|Dollars=16/$16/16.00",
"Mason|LAB|Nghiên cứu viên|A researcher interviews 75 students from a school of 800. Enter the sample size.|Sample size=75",
"Alice|PLANETARIUM|Thiên văn|The space show runs from 11:15 to 12:00. Enter its duration in minutes.|Minutes=45/forty-five",
"Isaac|DATA LAB|Phân tích dữ liệu|The measurements were 4, 6 and 8. Calculate their arithmetic mean.|Mean=6/six"
]],
["Union Station","Nhà ga",[
"Chloe|TICKETS|Bán vé|A one-way ticket is $14. A round trip is $22. How much do you save by buying a round trip instead of two singles?|Dollars saved=6/$6/six",
"Jacob|PLATFORM|Điều phối tàu|The train to Boston now leaves from platform nine instead of five. Complete the sign.|City=Boston|Platform=9/nine",
"Sofia|TIMETABLE|Lịch tàu|The 13:15 train is running twenty minutes late. Enter the new departure time.|Time=13:35/1:35 pm",
"Aaron|LOCKERS|Giữ hành lý|Store a backpack in locker C14 for two hours. Write the storage receipt.|Locker=C14|Item=backpack/a backpack|Hours=2/two"
]],
["Summit Gym","Trung tâm thể thao",[
"Amelia|MEMBERSHIP|Thành viên|A full year costs $360. Enter the average monthly price in dollars.|Price=30/$30/thirty",
"Kai|TRAINING|Huấn luyện viên|Ask the name of a machine. Complete the question with one word. What is this machine ___?|Missing word=called",
"Eva|POOL|Hồ bơi|The beginners’ class meets every Wednesday in lane six. Register for the correct session.|Day=Wednesday|Lane=6/six",
"Logan|TRACK|Điền kinh|Four laps cover one mile. Enter the number of laps for three miles.|Laps=12/twelve"
]]
];
export const districts=scenes.map(([name,vi,rows],id)=>({id,name,vi,staff:rows.map((row,i)=>{
 const [name,shop,role,prompt,...fields]=row.split('|')
 return {name,shop,role,prompt,id:id+'-'+i,fields:fields.map(f=>{const [label,values]=f.split('=');return {label,values:values.split('/')}})}
})}))
export function norm(s){return s.toLowerCase().trim().replace(/[’]/g,"'").replace(/[?.!]+$/,'').replace(/\s+/g,' ')}
export function periods(now=new Date()){
 const date=new Date(Date.UTC(now.getFullYear(),now.getMonth(),now.getDate()))
 const iso=()=>date.toISOString().slice(0,10),day=iso()
 date.setUTCDate(date.getUTCDate()-(date.getUTCDay()+6)%7)
 return [day,iso(),day.slice(0,7)]
}
