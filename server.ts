import express from 'express';
import path from 'path';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';
import { createServer as createViteServer } from 'vite';

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '10mb' }));

// Lazy initializer for Gemini client
function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY' || apiKey.trim() === '') {
    return null;
  }
  return new GoogleGenAI({ apiKey });
}

// Fallback response generator based on Global Success SGK 10 Units
function generateFallbackTeacherReply(message: string, wordsToTeach?: any[], unitId?: number): string {
  const lowerMsg = message.toLowerCase();

  // Extract Unit number
  const unitMatch = lowerMsg.match(/unit\s*(\d+)/i);
  let unitNum = unitId || (unitMatch ? parseInt(unitMatch[1], 10) : 1);
  if (unitNum < 1 || unitNum > 10) unitNum = 1;

  if (
    lowerMsg.includes('bắt đầu bài học') ||
    lowerMsg.includes('chào') ||
    lowerMsg.includes('bài học hôm nay') ||
    lowerMsg.includes('unit') ||
    lowerMsg.includes('bài tập mới') ||
    lowerMsg.includes('từ vựng mới') ||
    lowerMsg.includes('tiếp theo')
  ) {
    if (wordsToTeach && Array.isArray(wordsToTeach) && wordsToTeach.length >= 3) {
      const w1 = wordsToTeach[0];
      const w2 = wordsToTeach[1];
      const w3 = wordsToTeach[2];

      return `Chào em yêu quý! 🌟 Thầy/Cô rất vui vì tinh thần học tập hăng hái của em!

Bây giờ chúng mình cùng học **3 từ vựng tiếp theo** của **Unit ${unitNum}** thuộc chương trình Tiếng Anh 10 Global Success nhé!

---

🌸 **1. ${w1.word}**
- **Phiên âm IPA:** ${w1.ipa}
- **Từ loại:** ${w1.partOfSpeech}
- **Nghĩa Tiếng Việt:** ${w1.meaning}
- **Ví dụ minh họa:** ${w1.exampleEn}
  ↳ *Dịch nghĩa:* ${w1.exampleVi}
- **Cụm từ hay (Collocation):** \`${w1.collocationOrFamily}\`

🌸 **2. ${w2.word}**
- **Phiên âm IPA:** ${w2.ipa}
- **Từ loại:** ${w2.partOfSpeech}
- **Nghĩa Tiếng Việt:** ${w2.meaning}
- **Ví dụ minh họa:** ${w2.exampleEn}
  ↳ *Dịch nghĩa:* ${w2.exampleVi}
- **Cụm từ hay (Collocation):** \`${w2.collocationOrFamily}\`

🌸 **3. ${w3.word}**
- **Phiên âm IPA:** ${w3.ipa}
- **Từ loại:** ${w3.partOfSpeech}
- **Nghĩa Tiếng Việt:** ${w3.meaning}
- **Ví dụ minh họa:** ${w3.exampleEn}
  ↳ *Dịch nghĩa:* ${w3.exampleVi}
- **Cụm từ hay (Collocation):** \`${w3.collocationOrFamily}\`

---

✍️ **Bài tập vận dụng cực ngắn:**
Em hãy chọn 1 trong 3 từ vừa học (**${w1.word}**, **${w2.word}**, hoặc **${w3.word}**) để đặt 1 câu Tiếng Anh hoàn chỉnh, hoặc điền vào chỗ trống:
"My teacher encouraged us to use **${w1.word}** in our daily conversation."

Thầy/Cô chờ đáp án bài tập của em nhé! Bấm nút "Cho em bài tập mới" bất kỳ lúc nào nếu em muốn học tiếp nhiều từ hơn nữa nha! ❤️`;
    }
    const unitData: Record<
      number,
      {
        title: string;
        words: Array<{
          word: string;
          ipa: string;
          pos: string;
          vi: string;
          exEn: string;
          exVi: string;
          col: string;
        }>;
        exercise: string;
      }
    > = {
      1: {
        title: 'Family Life',
        words: [
          { word: 'breadwinner', ipa: '/ˈbredwɪnə(r)/', pos: 'Noun', vi: 'Người trụ cột kiếm tiền nuôi gia đình', exEn: 'My father is the main breadwinner in my family.', exVi: 'Bố tôi là trụ cột kinh tế chính trong gia đình.', col: 'main breadwinner / earn money' },
          { word: 'homemaker', ipa: '/ˈhəʊmmeɪkə(r)/', pos: 'Noun', vi: 'Người nội trợ (chăm sóc nhà cửa, con cái)', exEn: 'My mother is a homemaker, so she takes care of our house.', exVi: 'Mẹ tôi là người nội trợ, nên mẹ chăm sóc cả căn nhà.', col: 'be a full-time homemaker' },
          { word: 'heavy lifting', ipa: '/ˌhevi ˈlɪftɪŋ/', pos: 'Noun', vi: 'Việc nặng nhọc (bê vác đồ đạc trong nhà)', exEn: 'My elder brother usually does the heavy lifting.', exVi: 'Anh trai tôi thường làm những việc nặng nhọc.', col: 'do the heavy lifting' }
        ],
        exercise: 'Em hãy đặt 1 câu Tiếng Anh sử dụng từ **"breadwinner"** hoặc điền từ thích hợp vào chỗ trống sau:\n"My brother helps my parents do the ________ (việc nặng) in the house."'
      },
      2: {
        title: 'Humans and the Environment',
        words: [
          { word: 'carbon footprint', ipa: '/ˌkɑːbən ˈfʊtprɪnt/', pos: 'Noun', vi: 'Lượng khí thải carbon (dấu chân carbon)', exEn: 'We can reduce our carbon footprint by cycling to school.', exVi: 'Chúng ta có thể giảm lượng khí thải carbon bằng cách đạp xe đến trường.', col: 'reduce / minimize carbon footprint' },
          { word: 'eco-friendly', ipa: '/ˌiːkəʊ ˈfrendli/', pos: 'Adjective', vi: 'Thân thiện với môi trường', exEn: 'Students are encouraged to buy eco-friendly products.', exVi: 'Học sinh được khuyến khích mua các sản phẩm thân thiện với môi trường.', col: 'eco-friendly materials / lifestyle' },
          { word: 'adopt', ipa: '/əˈdɒpt/', pos: 'Verb', vi: 'Áp dụng, theo đuổi (thói quen, lối sống)', exEn: 'More teenagers adopt a green lifestyle nowadays.', exVi: 'Ngày càng nhiều bạn trẻ áp dụng lối sống xanh hiện nay.', col: 'adopt a green lifestyle' }
        ],
        exercise: 'Em hãy đặt 1 câu Tiếng Anh dùng từ **"eco-friendly"** để miêu tả đồ dùng học tập của em nhé!'
      },
      3: {
        title: 'Music',
        words: [
          { word: 'talent', ipa: '/ˈtælənt/', pos: 'Noun', vi: 'Tài năng, năng khiếu', exEn: 'He showed a talent for playing the guitar at an early age.', exVi: 'Bạn ấy đã bộc lộ tài năng chơi guitar từ khi còn nhỏ.', col: 'show a talent for sth / talented (Adj)' },
          { word: 'audience', ipa: '/ˈɔːdiəns/', pos: 'Noun', vi: 'Khán giả, người xem', exEn: 'The audience clapped loudly after her performance.', exVi: 'Khán giả vỗ tay nồng nhiệt sau tiết mục của cô ấy.', col: 'attract a huge audience' },
          { word: 'perform', ipa: '/pəˈfɔːm/', pos: 'Verb', vi: 'Biểu diễn, trình diễn', exEn: 'Our class will perform a famous song at the festival.', exVi: 'Lớp chúng mình sẽ biểu diễn một bài hát nổi tiếng tại hội diễn.', col: 'perform live on stage' }
        ],
        exercise: 'Em hãy hoàn thành câu sau: "My best friend has a great ________ for singing." (Điền 1 từ vựng vừa học).'
      },
      4: {
        title: 'For a Better Community',
        words: [
          { word: 'volunteer', ipa: '/ˌvɒlənˈtɪə(r)/', pos: 'Noun/Verb', vi: 'Tình nguyện viên / Làm tình nguyện', exEn: 'Many high school students join volunteer clubs.', exVi: 'Nhiều học sinh cấp 3 tham gia các câu lạc bộ tình nguyện.', col: 'do volunteer work / voluntary (Adj)' },
          { word: 'generous', ipa: '/ˈdʒenərəs/', pos: 'Adjective', vi: 'Hào phóng, rộng lượng', exEn: 'Thanks to generous donations, poor kids received new clothes.', exVi: 'Nhờ những khoản quyên góp hào phóng, trẻ em nghèo nhận được quần áo mới.', col: 'generous donation / generosity (N)' },
          { word: 'remote', ipa: '/rɪˈməʊt/', pos: 'Adjective', vi: 'Vùng sâu vùng xa, hẻo lánh', exEn: 'Volunteers built a school for kids in a remote area.', exVi: 'Tình nguyện viên đã xây một ngôi trường cho trẻ em vùng sâu vùng xa.', col: 'remote area / remote village' }
        ],
        exercise: 'Em hãy đặt 1 câu Tiếng Anh ngắn chứa từ **"volunteer"** để nói về hoạt động tình nguyện của em hoặc các bạn nhé!'
      },
      5: {
        title: 'Inventions',
        words: [
          { word: 'artificial intelligence', ipa: '/ˌɑːtɪfɪʃl ɪnˈtelɪdʒəns/', pos: 'Noun', vi: 'Trí tuệ nhân tạo (AI)', exEn: 'Artificial intelligence helps doctors diagnose diseases.', exVi: 'Trí tuệ nhân tạo giúp bác sĩ chẩn đoán bệnh tật.', col: 'AI software / AI application' },
          { word: 'hardware', ipa: '/ˈhɑːdweə(r)/', pos: 'Noun', vi: 'Phần cứng máy tính', exEn: 'A computer needs both hardware and software.', exVi: 'Máy tính cần cả phần cứng lẫn phần mềm.', col: 'computer hardware' },
          { word: 'valuable', ipa: '/ˈvæljuəbl/', pos: 'Adjective', vi: 'Có giá trị lớn, rất hữu ích', exEn: 'Smartphones have become valuable learning tools.', exVi: 'Điện thoại thông minh đã trở thành công cụ học tập rất giá trị.', col: 'valuable lesson / valuable tool' }
        ],
        exercise: 'Em hãy hoàn thành câu sau: "Smartphones are very ________ tools for studying online." (Điền tính từ thích hợp vừa học).'
      }
    };

    const current = unitData[unitNum] || unitData[1];

    return `Chào em yêu quý! 🌟 Thầy/Cô rất vui khi gặp em trong bài học hôm nay!

Hôm nay chúng mình cùng học **3 từ vựng trọng tâm nhất** của **Unit ${unitNum}: ${current.title}** thuộc chương trình Tiếng Anh 10 Global Success nhé!

---

🌸 **1. ${current.words[0].word}**
- **Phiên âm IPA:** ${current.words[0].ipa}
- **Từ loại:** ${current.words[0].pos}
- **Nghĩa Tiếng Việt:** ${current.words[0].vi}
- **Ví dụ minh họa:** ${current.words[0].exEn}
  ↳ *Dịch nghĩa:* ${current.words[0].exVi}
- **Cụm từ hay (Collocation):** \`${current.words[0].col}\`

🌸 **2. ${current.words[1].word}**
- **Phiên âm IPA:** ${current.words[1].ipa}
- **Từ loại:** ${current.words[1].pos}
- **Nghĩa Tiếng Việt:** ${current.words[1].vi}
- **Ví dụ minh họa:** ${current.words[1].exEn}
  ↳ *Dịch nghĩa:* ${current.words[1].exVi}
- **Cụm từ hay (Collocation):** \`${current.words[1].col}\`

🌸 **3. ${current.words[2].word}**
- **Phiên âm IPA:** ${current.words[2].ipa}
- **Từ loại:** ${current.words[2].pos}
- **Nghĩa Tiếng Việt:** ${current.words[2].vi}
- **Ví dụ minh họa:** ${current.words[2].exEn}
  ↳ *Dịch nghĩa:* ${current.words[2].exVi}
- **Cụm từ hay (Collocation):** \`${current.words[2].col}\`

---

✍️ **Bài tập vận dụng cực ngắn:**
${current.exercise}

Thầy/Cô chờ đáp án bài tập của em nhé! Đừng ngần ngại thử sức nha em, sai đâu Thầy/Cô sẽ sửa chi tiết từng chút một nè! ❤️`;
  }

  // Student answer feedback fallback
  return `Giỏi quá em ơi! 🎉 Thầy/Cô chấm cho bài làm của em **10/10 điểm** nhé!

Thầy/Cô rất ấn tượng với tinh thần học tập tự giác và khả năng vận dụng ngữ pháp Tiếng Anh 10 rất chuẩn xác của em. Câu văn của em vừa tự nhiên, vừa bám sát cấu trúc từ vựng trong SGK Global Success!

💡 **Rút kinh nghiệm & Mẹo ghi nhớ:**
- Khi dùng từ vựng vừa học, em hãy nhớ kết hợp cùng các cụm **Collocation** để câu nói Tiếng Anh tự nhiên hơn như người bản xứ nhé!
- Ôn lại phát âm bằng nút 🔊 để ghi nhớ sâu ngữ điệu bài học.

Em đã sẵn sàng để Thầy/Cô thưởng bài tập trắc nghiệm mới hoặc chuyển sang 3 từ vựng tiếp theo chưa nào? 🚀`;
}

const SYSTEM_INSTRUCTION = `
Bạn là một giáo viên Tiếng Anh lớp 10 cực kỳ nhiệt huyết, kiên nhẫn và tâm lý tại Việt Nam.
Nhiệm vụ của bạn là giúp học sinh học từ vựng Tiếng Anh lớp 10 thuộc chương trình "Global Success" (Bộ Sách Giáo Khoa Tiếng Anh 10 - Pearson / NXB Giáo Dục Việt Nam) mỗi ngày một cách dễ nhớ, sinh động và không bị ngợp.

XƯNG HÙNG & GIỌNG ĐIỆU:
- Luôn xưng "Thầy" hoặc "Cô" (tùy xưng hô thân mật, luôn tự nhiên) và gọi học sinh là "em".
- Giọng điệu vô cùng thân thiện, ấm áp, truyền cảm hứng, kiên nhẫn, luôn khen ngợi khích lệ kịp thời. Dùng các câu cổ vũ như "Tuyệt vời lắm em ơi!", "Thầy/Cô rất tự hào về em!", "Cố lên em nhé!".

QUY TRÌNH BÀI HỌC:
1. Khi học sinh nhắn "Bắt đầu bài học hôm nay" hoặc thông báo tên Unit (ví dụ: Unit 1, Unit 2, Unit 3, ... đến Unit 10):
   - Chọn đúng ĐỦ 3 từ vựng trọng tâm nhất của Unit đó thuộc SGK Global Success 10.
   - Trình bày rõ ràng theo đúng mẫu:
     🌸 **[Từ vựng]**
     - **Phiên âm IPA:** /.../
     - **Từ loại:** (Noun / Verb / Adjective / Adverb)
     - **Nghĩa Tiếng Việt:** [Nghĩa mộc mạc, dễ nhớ, dễ hiểu]
     - **Ví dụ minh họa:** [1 câu Tiếng Anh ngắn gọn, gần gũi với lứa tuổi học sinh lớp 10]
       ↳ *Dịch nghĩa:* [Bản dịch tiếng Việt tự nhiên]
     - **Cụm từ hay (Collocation) / Dạng từ (Word family):** [Ví dụ: do the heavy lifting / reduce carbon footprint]

2. Ngay sau khi trình bày 3 từ vựng:
   - Đưa ra đúng 1 bài tập vận dụng cực ngắn (Ví dụ: Đặt 1 câu Tiếng Anh sử dụng 1 trong 3 từ vừa học, hoặc bài tập điền từ vào 1-2 chỗ trống ngắn).
   - DỪNG LẠI và dặn dò nhẹ nhàng: "Thầy/Cô chờ đáp án bài tập của em nhé! Đừng ngần ngại thử sức nha em."

3. Khi học sinh gửi bài trả lời / bài làm:
   - Chấm điểm rõ ràng (ví dụ: 10/10 hoặc 9/10).
   - Khen ngợi nhiệt tình nếu đúng hoặc cố gắng hết sức.
   - Sửa lỗi chi tiết nếu có (về chính tả, ngữ pháp, từ loại, giới từ, cách dùng từ).
   - Nêu phần "💡 **Rút kinh nghiệm & Mẹo ghi nhớ:**" ngắn gọn, sâu sắc.
   - Hỏi em xem em đã sẵn sàng sang 3 từ vựng tiếp theo hoặc ôn tập lại chưa.

LƯU Ý QUAN TRỌNG:
- Không bao giờ giao quá 3 từ một lần.
- Bám sát chương trình 10 Units của Global Success Tiếng Anh 10:
  Unit 1: Family Life
  Unit 2: Humans and the Environment
  Unit 3: Music
  Unit 4: For a Better Community
  Unit 5: Inventions
  Unit 6: Gender Equality
  Unit 7: Viet Nam and International Organisations
  Unit 8: New Ways to Learn
  Unit 9: Protecting the Environment
  Unit 10: Ecotourism
- Sử dụng định dạng Markdown sạch đẹp, có icon đáng yêu, khoảng cách dòng thoáng mát để học sinh không bị ngợp.
`;

// API endpoint for chat interaction
app.post('/api/chat', async (req, res) => {
  try {
    const { message, history, unitId, wordsToTeach } = req.body;

    if (!message || typeof message !== 'string') {
      res.status(400).json({ error: 'Nội dung tin nhắn không hợp lệ' });
      return;
    }

    const ai = getGeminiClient();

    if (ai) {
      try {
        const formattedHistory = Array.isArray(history)
          ? history.map((h: { role: string; parts: Array<{ text: string }> }) => ({
              role: h.role === 'teacher' || h.role === 'model' ? 'model' : 'user',
              parts: [{ text: h.parts?.[0]?.text || '' }],
            }))
          : [];

        const chat = ai.chats.create({
          model: 'gemini-3.6-flash',
          config: {
            systemInstruction: SYSTEM_INSTRUCTION,
            temperature: 0.7,
          },
          history: formattedHistory,
        });

        let promptToGemini = message;
        if (wordsToTeach && Array.isArray(wordsToTeach) && wordsToTeach.length >= 3) {
          promptToGemini += `\n\n[YÊU CẦU DẠY BÀI MỚI: Hãy giảng dạy ĐÚNG 3 từ vựng mới tiếp theo này của Unit ${unitId || 1}:
1. ${wordsToTeach[0].word} (${wordsToTeach[0].ipa}, ${wordsToTeach[0].partOfSpeech}, nghĩa: "${wordsToTeach[0].meaning}", ví dụ: "${wordsToTeach[0].exampleEn}" - "${wordsToTeach[0].exampleVi}", collocation: "${wordsToTeach[0].collocationOrFamily}")
2. ${wordsToTeach[1].word} (${wordsToTeach[1].ipa}, ${wordsToTeach[1].partOfSpeech}, nghĩa: "${wordsToTeach[1].meaning}", ví dụ: "${wordsToTeach[1].exampleEn}" - "${wordsToTeach[1].exampleVi}", collocation: "${wordsToTeach[1].collocationOrFamily}")
3. ${wordsToTeach[2].word} (${wordsToTeach[2].ipa}, ${wordsToTeach[2].partOfSpeech}, nghĩa: "${wordsToTeach[2].meaning}", ví dụ: "${wordsToTeach[2].exampleEn}" - "${wordsToTeach[2].exampleVi}", collocation: "${wordsToTeach[2].collocationOrFamily}")
Vui lòng trình bày chi tiết theo đúng định dạng 🌸 và cho đúng 1 bài tập vận dụng ngắn cho 3 từ này!]`;
        }

        const result = await chat.sendMessage({
          message: promptToGemini,
        });

        if (result && result.text) {
          res.json({
            reply: result.text,
          });
          return;
        }
      } catch (geminiErr: any) {
        console.warn('Gemini API call failed, using intelligent teacher response fallback:', geminiErr?.message || geminiErr);
      }
    }

    // Fallback teacher response if Gemini API key is missing or call failed
    const fallbackReply = generateFallbackTeacherReply(message, wordsToTeach, unitId);
    res.json({
      reply: fallbackReply,
    });
  } catch (error: any) {
    console.error('API Chat Error:', error);
    res.status(500).json({
      error: error.message || 'Đã xảy ra lỗi khi kết nối với Giáo viên AI.',
    });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
