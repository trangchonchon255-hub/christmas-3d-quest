export interface MemoryQuestion {
  id: number;
  category: string;
  question: string;
  chips: string[];
}

export const DEFAULT_MEMORIES: MemoryQuestion[] = [
  {
    id: 1,
    category: 'Ấn tượng đầu tiên',
    question: 'Khoảnh khắc đầu tiên khiến trái tim bạn rung rinh vì người ấy là khi nào?',
    chips: [
      'Nụ cười rạng rỡ lần đầu gặp',
      'Ánh mắt dịu dàng lúc nhìn nhau',
      'Giọng nói ấm áp khiến mình nhớ mãi',
      'Cách người ấy quan tâm những điều nhỏ bé',
    ],
  },
  {
    id: 2,
    category: 'Ấn tượng đầu tiên',
    question: 'Điều nhỏ nhặt nào ở đối phương làm bạn thấy đáng yêu đến mức mỉm cười một mình?',
    chips: [
      'Lúc ngái ngủ hoặc làm nũng',
      'Thói quen chăm chút rất dễ thương',
      'Biểu cảm bất ngờ hay cười tít mắt',
      'Cách nhắn tin đầy năng lượng tích cực',
    ],
  },
  {
    id: 3,
    category: 'Kỷ niệm ngọt ngào',
    question: 'Buổi hẹn hò nào của hai đứa mà bạn muốn được sống lại thêm một lần nữa?',
    chips: [
      'Buổi tối đi dạo dưới ánh đèn phố',
      'Lần đầu cùng đi ăn món cả hai thích',
      'Chuyến đi xa đầu tiên bên nhau',
      'Khoảnh khắc ngồi yên bình bên ly trà ấm',
    ],
  },
  {
    id: 4,
    category: 'Kỷ niệm ngọt ngào',
    question: 'Món quà hoặc lời nói bất ngờ nào từ người ấy làm bạn xúc động nhất?',
    chips: [
      'Một lời chúc đúng lúc đang mệt mỏi',
      'Món quà nhỏ tự tay chuẩn bị',
      'Cái ôm thật chặt không cần nói lời nào',
      'Tấm thiệp viết tay chứa đầy chân thành',
    ],
  },
  {
    id: 5,
    category: 'Kỷ niệm ngọt ngào',
    question: 'Nếu chọn một bài hát làm nhạc nền cho câu chuyện của hai người, đó sẽ là giai điệu nào?',
    chips: [
      'Bản nhạc hộp Giáng Sinh êm dịu',
      'Một khúc ballad ngọt ngào ngày mưa',
      'Giai điệu acoustic ấm áp đêm đông',
      'Bài hát cả hai hay ngân nga cùng nhau',
    ],
  },
  {
    id: 6,
    category: 'Sự thấu hiểu',
    question: 'Khi một trong hai người mệt mỏi hay áp lực, điều gì ở đối phương giúp bạn bình yên trở lại?',
    chips: [
      'Sự lắng nghe kiên nhẫn không phán xét',
      'Cái nắm tay siết nhẹ đầy tin tưởng',
      'Câu nói "Có mình ở đây rồi"',
      'Nụ cười làm tan biến mọi lo âu',
    ],
  },
  {
    id: 7,
    category: 'Sự thấu hiểu',
    question: 'Bạn thích nhất điều gì trong cách hai đứa vượt qua những lúc hiểu lầm nhỏ?',
    chips: [
      'Luôn chọn nói chuyện thẳng thắn nhẹ nhàng',
      'Không ai để đối phương buồn quá lâu',
      'Biết nhường nhịn vì trân trọng nhau',
      'Sau cơn mưa trời lại sáng và thương hơn',
    ],
  },
  {
    id: 8,
    category: 'Hơi ấm mùa đông',
    question: 'Trong tiết trời se lạnh mùa Giáng Sinh, khoảnh khắc nào bên nhau làm bạn thấy ấm áp nhất?',
    chips: [
      'Đan tay nhau đi giữa phố đèn lấp lánh',
      'Cùng uống cacao nóng và trò chuyện thâu đêm',
      'Khoác chung chiếc khăn ấm dưới trời gió lạnh',
      'Chụp ảnh bên cây thông Noel rực rỡ',
    ],
  },
  {
    id: 9,
    category: 'Hơi ấm mùa đông',
    question: 'Nếu được gửi một điều ước lên ngôi sao băng đêm nay cho người ấy, bạn sẽ ước gì?',
    chips: [
      'Người ấy luôn bình an và mỉm cười mỗi ngày',
      'Mọi dự định của hai đứa đều suôn sẻ',
      'Sức khỏe dồi dào và thật nhiều niềm vui',
      'Mùa đông năm nào cũng có nhau bên cạnh',
    ],
  },
  {
    id: 10,
    category: 'Hơi ấm mùa đông',
    question: 'Mùi hương hoặc hình ảnh nào khiến bạn lập tức nghĩ đến người ấy?',
    chips: [
      'Mùi hương dịu nhẹ trên áo khoác quen thuộc',
      'Ánh đèn vàng ấm áp quán quen',
      'Bầu trời hoàng hôn hoặc đêm đầy sao',
      'Những ly đồ uống quen thuộc mỗi lần hẹn',
    ],
  },
  {
    id: 11,
    category: 'Lời cảm ơn thầm kín',
    question: 'Điều bạn muốn nói lời "Cảm ơn" người ấy nhất trong suốt năm vừa qua là gì?',
    chips: [
      'Cảm ơn vì đã luôn kiên nhẫn và đồng hành',
      'Cảm ơn vì đã xuất hiện làm cuộc sống rực rỡ hơn',
      'Cảm ơn vì những quan tâm âm thầm mỗi ngày',
      'Cảm ơn vì đã luôn tin tưởng và chọn ở bên',
    ],
  },
  {
    id: 12,
    category: 'Lời cảm ơn thầm kín',
    question: 'Ở bên cạnh người ấy, bạn cảm thấy bản thân mình thay đổi tích cực như thế nào?',
    chips: [
      'Biết yêu thương và dịu dàng hơn mỗi ngày',
      'Cười nhiều hơn và lạc quan hơn hẳn',
      'Có thêm động lực cố gắng cho tương lai',
      'Cảm thấy an tâm được là chính mình',
    ],
  },
  {
    id: 13,
    category: 'Lời hứa tương lai',
    question: 'Một trải nghiệm hoặc chuyến đi trong mơ mà bạn muốn cùng người ấy thực hiện sắp tới?',
    chips: [
      'Đón tuyết rơi hoặc săn cực quang cùng nhau',
      'Một chuyến roadtrip ngắm biển và núi đồi',
      'Cùng nấu một bữa tối Giáng Sinh thật ấm cúng',
      'Lưu giữ thật nhiều bức ảnh Polaroid qua từng năm',
    ],
  },
  {
    id: 14,
    category: 'Lời hứa tương lai',
    question: 'Trước khi chạm đỉnh hội ngộ đêm Giáng Sinh, bạn muốn nhắn gửi điều gì cho người ấy?',
    chips: [
      'Giáng Sinh an lành nhé, thương thật nhiều!',
      'Dù đường có dốc tuyết, mình vẫn luôn đi cùng nhau',
      'Mong khoảnh khắc này sẽ còn lặp lại rất nhiều năm sau',
      'Hạnh phúc nhất là có bạn ở cuối chặng đường này ♥',
    ],
  },
];

export const DEFAULT_CUSTOM_MESSAGE =
  'Gửi {partner} thương mến,\n\nGiữa bầu trời đêm Giáng Sinh rực rỡ ánh cực quang, mỗi bước chân qua từng bậc đá tuyết đều lưu giữ một mảnh ký ức dịu dàng của {player} và {partner}.\n\nCảm ơn vì đã luôn là ánh sao ấm áp nhất trong mùa đông này. Chúc hai đứa một mùa Giáng Sinh an lành, ngập tràn tiếng cười và thật nhiều mùa đông hạnh phúc bên nhau mãi về sau! ♥';

export const SHOOTING_STAR_WISHES: string[] = [
  '✨ Sao băng vừa lướt qua — điều ước bình an đã được gửi lên bầu trời!',
  '🌠 Chạm ánh sao băng: chúc hai bạn một đêm Giáng Sinh thật ấm áp!',
  '💫 Ngôi sao ước nguyện tỏa sáng cho tình yêu bền lâu của hai người!',
  '✨ Một vệt sáng bạc vừa mang theo lời chúc ngọt ngào lên dải cực quang!',
  '🌠 Sao băng chứng giám: mọi khoảnh khắc bên nhau đều là phép màu!',
  '💫 Ánh sao đêm đông vừa thắp thêm niềm vui cho hành trình leo núi!',
  '✨ Điều ước nhỏ dưới bầu trời đầy sao đã được gói ghém vào rương báu!',
  '🌠 Ngôi sao băng lấp lánh chúc hai trái tim luôn hướng về nhau!',
];
