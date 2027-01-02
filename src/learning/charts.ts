// Fictional mini-datasets for guided Task 1 practice. Each answer is grounded
// in a displayed figure. Keep question IDs stable across copy edits.
export const years = [2021, 2022, 2023, 2024, 2025];
export const earnings = [15, 18, 18, 24, 30];
export const routes = [
  ["Bus", 60],
  ["Rail", 45],
  ["Ferry", 15],
] as const;
export const modes = [
  ["Bus", 40],
  ["Car", 30],
  ["Bicycle", 20],
  ["On foot", 10],
] as const;
export const courses = [
  ["Science", 40, 55],
  ["Arts", 35, 25],
  ["Business", 25, 20],
] as const;
export const options = [
  {
    title: "Biểu đồ đường",
    heading: "Average monthly salary",
    unit: "Lương bình quân tháng · triệu VND",
    alt: years.map((year, i) => year + " — " + earnings[i]).join(", "),
    chart: "line",
    questions: [
      [
        "salary-by",
        "Between 2021 and 2025, the average monthly salary increased ___ VND 15 million.",
        "Chọn giới từ chỉ mức tăng.",
        ["by", "to", "from"],
        "Lương tăng thêm 15 triệu đồng mỗi tháng.",
        "30 − 15 = 15. Động từ increase đi với by khi theo sau là lượng thay đổi. To sẽ chỉ mức cuối.",
      ],
      [
        "salary-to",
        "The average monthly salary rose ___ VND 30 million in 2025.",
        "Điền giới từ chỉ giá trị cuối.",
        ["to", "by", "at"],
        "Năm 2025, mức lương bình quân tháng tăng lên 30 triệu đồng.",
        "Điểm cuối là 30. Dùng rise to + mức đạt được. Rise by 30 million sẽ có nghĩa là tăng thêm 30 triệu.",
      ],
      [
        "salary-from",
        "From 2023 to 2024, the monthly figure rose ___.",
        "Chọn cả mức đầu và mức cuối.",
        [
          "from 18 to 24 million VND",
          "from 15 to 24 million VND",
          "from 18 to 30 million VND",
        ],
        "Từ 2023 đến 2024, mức lương tháng tăng từ 18 lên 24 triệu đồng.",
        "Đọc đúng hai mốc 2023 và 2024. Trong cấu trúc from A to B, A là giá trị đầu, B là giá trị cuối.",
      ],
      [
        "salary-of",
        "There was an increase ___ VND 6 million in the average monthly salary from 2024 to 2025.",
        "Chọn giới từ đi sau danh từ increase.",
        ["of", "by", "at"],
        "Từ 2024 đến 2025, mức lương bình quân tháng tăng thêm 6 triệu đồng.",
        "30 − 24 = 6. Với danh từ, dùng an increase of + lượng tăng. Với động từ, viết the salary increased by VND 6 million.",
      ],
    ],
  },
  {
    title: "Biểu đồ cột",
    heading: "Passenger trips in June",
    unit: "Lượt hành khách trong tháng Sáu · nghìn lượt",
    alt: routes.map(([k, v]) => k + " — " + v).join(", "),
    chart: "bars",
    questions: [
      [
        "trips-difference",
        "The number of bus trips exceeded that of rail trips ___ 15,000.",
        "Điền giới từ chỉ phần chênh lệch.",
        ["by", "of", "to"],
        "Số lượt đi xe buýt nhiều hơn số lượt đi tàu 15.000 lượt.",
        "60.000 − 45.000 = 15.000. Cấu trúc A exceeds B by X chỉ mức A nhiều hơn B.",
      ],
      [
        "trips-ratio",
        "There were ___ as many rail trips as ferry trips.",
        "So sánh theo số lần.",
        ["three times", "twice", "four times"],
        "Số lượt đi tàu gấp ba lần số lượt đi phà.",
        "45.000 ÷ 15.000 = 3. So sánh số lượng đếm được bằng three times as many … as.",
      ],
      [
        "trips-respectively",
        "Rail and ferry services recorded ___ trips, respectively.",
        "Ghép số liệu theo thứ tự được nhắc đến.",
        ["45,000 and 15,000", "15,000 and 45,000", "60,000 and 15,000"],
        "Tàu và phà lần lượt ghi nhận 45.000 và 15.000 lượt đi.",
        "Respectively giữ nguyên thứ tự. Rail đứng trước nên số đầu là 45.000. Trục ghi nghìn lượt.",
      ],
    ],
  },
  {
    title: "Biểu đồ tròn",
    heading: "Main way of getting to work",
    unit: "Phương tiện đi làm chính · tỷ lệ người trả lời",
    alt: modes.map(([k, v]) => k + " — " + v + "%").join(", "),
    chart: "pie",
    questions: [
      [
        "mode-account",
        "Bus users accounted ___ 40% of respondents.",
        "Chọn giới từ trong cụm mang nghĩa chiếm tỷ lệ.",
        ["for", "of", "to"],
        "Người đi xe buýt chiếm 40% số người trả lời.",
        "Account for + tỷ lệ diễn đạt phần đóng góp vào tổng số. 40% là nhóm lớn nhất nhưng chưa chiếm đa số tuyệt đối.",
      ],
      [
        "mode-fraction",
        "What proportion of respondents cycled to work?",
        "Diễn đạt tỷ lệ người đi xe đạp dưới dạng phân số.",
        ["One fifth", "One quarter", "One tenth"],
        "Một phần năm số người trả lời đi làm bằng xe đạp.",
        "20% = 20/100 = 1/5. One quarter là 25%, còn one tenth là 10%.",
      ],
      [
        "mode-combined",
        "The combined share of walking and cycling was ___ the share of car travel.",
        "So sánh hai nhóm gộp với nhóm đi ô tô.",
        ["equal to", "twice", "half"],
        "Tổng tỷ lệ đi bộ và đi xe đạp bằng tỷ lệ đi ô tô.",
        "10% + 20% = 30%. Ô tô cũng chiếm 30%, nên dùng equal to.",
      ],
    ],
  },
  {
    title: "Bảng số liệu",
    heading: "Students by field of study",
    unit: "Cơ cấu sinh viên theo ngành · % từng năm",
    chart: "table",
    questions: [
      [
        "study-points",
        "The proportion of science students rose from 40% to 55%, a gain of ___.",
        "Phân biệt phần trăm với điểm phần trăm.",
        ["15 percentage points", "15 percent", "55 percentage points"],
        "Tỷ lệ sinh viên khoa học tăng 15 điểm phần trăm.",
        "55% − 40% = 15 điểm phần trăm. Mức tăng tương đối là 15 ÷ 40 × 100 = 37,5%, nên viết 15 percent sẽ sai.",
      ],
      [
        "study-relative",
        "Relative to its 2020 value, the share of business students fell by ___.",
        "Tính mức giảm tương đối so với tỷ lệ ban đầu.",
        ["20%", "5%", "25%"],
        "So với năm 2020, tỷ trọng sinh viên kinh doanh giảm 20%.",
        "Mức giảm là 25 − 20 = 5 điểm phần trăm. Chia 5 cho mức gốc 25 rồi nhân 100 được 20%.",
      ],
      [
        "study-overview",
        "Which overview is supported by the table?",
        "Chọn nhận định khái quát có căn cứ.",
        [
          "Science had the largest share in both years.",
          "The share of arts students rose.",
          "The total number of students doubled.",
        ],
        "Khoa học chiếm tỷ trọng cao nhất trong cả hai năm.",
        "40% và 55% đều đứng đầu cột tương ứng. Arts giảm từ 35% xuống 25%. Bảng chỉ có tỷ lệ nên không suy ra được tổng số sinh viên.",
      ],
    ],
  },
] as const;
