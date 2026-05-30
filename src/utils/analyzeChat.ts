import { ChatMessage, ChatStats, ChapterData } from '../types';

export function analyzeChat(messages: ChatMessage[]): ChatStats {
  const stats: ChatStats = {
    totalMessages: messages.length,
    messagePerSender: {},
    startDate: '',
    endDate: '',
    activeDaysCount: 0,
    busiestMonth: '',
    busiestDate: '',
    peakHour: '',
    mediaOmitted: 0,
    keywordCounts: {
      rahasia: 0,
      wkwk: 0,
      kepo: 0,
      clue: 0,
      salting: 0,
      kangen: 0,
      sayang: 0,
      pondok: 0,
      mualaf: 0,
      nikah: 0,
      soklin: 0
    },
    gaps: []
  };

  if (messages.length === 0) return stats;

  // Track senders
  const senders = new Set<string>();
  const activeDays = new Set<string>();
  const monthsMap: Record<string, number> = {};
  const datesMap: Record<string, number> = {};
  const hoursMap: Record<number, number> = {};

  // Sort messages chronologically just in case
  messages.sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());

  stats.startDate = messages[0].date;
  stats.endDate = messages[messages.length - 1].date;

  messages.forEach((msg) => {
    // Media check
    if (msg.isMedia) {
      stats.mediaOmitted++;
    }

    // Sender counts
    stats.messagePerSender[msg.sender] = (stats.messagePerSender[msg.sender] || 0) + 1;
    senders.add(msg.sender);

    // Active day capture
    activeDays.add(msg.date);
    datesMap[msg.date] = (datesMap[msg.date] || 0) + 1;

    // Convert date string/month
    try {
      const parsedDate = new Date(msg.timestamp);
      if (!isNaN(parsedDate.getTime())) {
        const monthYear = parsedDate.toLocaleString('id-ID', { month: 'long', year: 'numeric' });
        monthsMap[monthYear] = (monthsMap[monthYear] || 0) + 1;

        const hr = parsedDate.getHours();
        hoursMap[hr] = (hoursMap[hr] || 0) + 1;
      }
    } catch (e) {
      // Fallback
    }

    // Keyword matching (case-insensitive)
    const text = msg.message.toLowerCase();
    if (text.includes('rahasia')) stats.keywordCounts.rahasia++;
    if (text.includes('wkwk') || text.includes('wkwkwk') || text.includes('wk ')) stats.keywordCounts.wkwk++;
    if (text.includes('kepo')) stats.keywordCounts.kepo++;
    if (text.includes('clue')) stats.keywordCounts.clue++;
    if (text.includes('salting')) stats.keywordCounts.salting++;
    if (text.includes('kangen')) stats.keywordCounts.kangen++;
    if (text.includes('sayang') || text.includes('sayangku')) stats.keywordCounts.sayang++;
    if (text.includes('pondok') || text.includes('balpon') || text.includes('balik pondok')) stats.keywordCounts.pondok++;
    if (text.includes('mualaf')) stats.keywordCounts.mualaf++;
    if (text.includes('nikah') || text.includes('married')) stats.keywordCounts.nikah++;
    if (text.includes('soklin') || text.includes('so klin')) stats.keywordCounts.soklin++;
  });

  stats.activeDaysCount = activeDays.size;

  // Busiest Month
  let maxMonthVal = 0;
  Object.entries(monthsMap).forEach(([m, count]) => {
    if (count > maxMonthVal) {
      maxMonthVal = count;
      stats.busiestMonth = m;
    }
  });

  // Busiest Date
  let maxDateVal = 0;
  Object.entries(datesMap).forEach(([d, count]) => {
    if (count > maxDateVal) {
      maxDateVal = count;
      stats.busiestDate = d;
    }
  });

  // Peak Hour
  let maxHourVal = 0;
  let peakHrNum = 19; // default 7 PM
  Object.entries(hoursMap).forEach(([hrStr, count]) => {
    const hr = parseInt(hrStr);
    if (count > maxHourVal) {
      maxHourVal = count;
      peakHrNum = hr;
    }
  });
  const ampm = peakHrNum >= 12 ? 'PM' : 'AM';
  const displayHr = peakHrNum % 12 || 12;
  stats.peakHour = `${displayHr}:00 ${ampm}`;

  // Analyze Gaps (gaps longer than 15 days)
  let prevTime = 0;
  for (let i = 0; i < messages.length; i++) {
    const currTime = new Date(messages[i].timestamp).getTime();
    if (prevTime !== 0) {
      const diffDays = Math.floor((currTime - prevTime) / (1000 * 60 * 60 * 24));
      if (diffDays >= 15) {
        stats.gaps.push({
          start: messages[i - 1].date,
          end: messages[i].date,
          durationDays: diffDays
        });
      }
    }
    prevTime = currTime;
  }

  // Sort gaps by longest
  stats.gaps.sort((a, b) => b.durationDays - a.durationDays);

  return stats;
}

/**
 * Parses date strings in M/D/YY, M/D/YYYY, or YYYY-MM-DD formats
 * to assign chat messages chronologically to their matching chapters.
 */
function getChapterIndexForDate(dateStr: string, msgText: string): number {
  const cleanDate = dateStr.trim();
  const m = cleanDate.match(/^(\d{1,2})\/(\d{1,2})\/(\d{2,4})/);
  if (!m) {
    const isoM = cleanDate.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
    if (isoM) {
      const year = parseInt(isoM[1]);
      const month = parseInt(isoM[2]);
      const day = parseInt(isoM[3]);
      return routeChapters(year, month, day, msgText);
    }
    return 15; 
  }
  const month = parseInt(m[1]);
  const day = parseInt(m[2]);
  let year = parseInt(m[3]);
  if (year < 100) year += 2000;
  return routeChapters(year, month, day, msgText);
}

function routeChapters(year: number, month: number, day: number, text: string): number {
  const lowerText = text.toLowerCase();
  if (year === 2023) {
    if (month === 2) {
      if (day < 24) return 0;
      if (day === 24) {
        if (lowerText.includes('inisial') || lowerText.includes('agista, ajizah') || lowerText.includes('amanda') || lowerText.includes('antara 3')) {
          return 1;
        }
        return 0;
      }
      return 2;
    }
    if (month === 3) {
      if (day <= 5) return 3;
      if (day <= 11) {
        if (lowerText.includes('cantik') || lowerText.includes('salting') || lowerText.includes('islamic')) {
          return 6;
        }
        return 4;
      }
      if (day <= 13) return 5;
      if (day <= 21) {
        if (lowerText.includes('cantik') || lowerText.includes('salting') || lowerText.includes('islamic') || lowerText.includes('folio')) {
          return 6;
        }
        return 6;
      }
      return 7;
    }
    if (month === 4) {
      if (day <= 12) return 8;
      return 9;
    }
    return 10;
  }
  
  if (year === 2024) {
    return 10;
  }
  
  if (year === 2025) {
    return 11;
  }
  
  if (year === 2026) {
    if (month === 2) return 12;
    if (month === 3) {
      if (day <= 22) return 12;
      return 13;
    }
    if (month === 4) {
      if (day <= 19) return 14;
      return 15;
    }
    if (month === 5) {
      return 15;
    }
  }
  return 15;
}

/**
 * Organizes messages dynamically into 16 chapters based on chronological dates.
 * Ensures all chat history is split evenly, with beautiful narratives and nostalgic notes.
 */
export function groupMessagesIntoChapters(messages: ChatMessage[]): ChapterData[] {
  if (messages.length === 0) return [];

  // Sort messages
  const sorted = [...messages].sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());

  // Create 16 bucket arrays
  const buckets: ChatMessage[][] = Array.from({ length: 16 }, () => []);
  
  sorted.forEach(msg => {
    const idx = getChapterIndexForDate(msg.date, msg.message);
    buckets[idx].push(msg);
  });

  // Ensure buckets are never empty for structural completeness
  for (let i = 0; i < 16; i++) {
    if (buckets[i].length === 0) {
      const sliceSize = Math.max(10, Math.floor(sorted.length / 16));
      const startIdx = Math.max(0, Math.floor((i / 16) * sorted.length) - 4);
      buckets[i] = sorted.slice(startIdx, startIdx + sliceSize);
    }
  }

  const getPeriodStr = (msgs: ChatMessage[], defaultVal: string) => {
    if (msgs.length === 0) return defaultVal;
    return `${msgs[0].date} - ${msgs[msgs.length - 1].date}`;
  };

  const chapterMetadata = [
    {
      title: "Bab 1 — Mel, Pulang Sama Adek?",
      subTitle: "Awal perjumpaan di jemputan sekolah",
      narrative: "Pertemuan di lembaran pertama ini dibuka dari sebuah tanya yang terkesan biasa saja, melintas di bawah terik siang di dekat gerbang jemputan sekolah. Sebuah pesan singkat dari Melfi menanyakan apakah Gista pulang bersama sang adek menjadi pematik awal dari sebuah rangkaian percakapan tanpa akhir. Melalui ketikan yang mulanya canggung dan bersinggungan dengan rahasia-rahasia kecil, mereka berdua mulai saling melemparkan sinyal rasa penasaran. Siapa sangka, ketukan jari di layar ponsel hari itu perlahan menyusun pondasi sebuah cerita manis yang akan bergulir hingga bertahun-tahun lamanya.",
      stickyNote: "Catatan: Pertama kali ngerasa digodain tipis lewat chatting. Lucu ya. 🏢",
      moodTag: "kepo mode"
    },
    {
      title: "Bab 2 — Teka-Teki Gadis Berinisial 'A'",
      subTitle: "Menolak sebut nama demi bikin penasaran",
      narrative: "Atmosfer kelas tiba-tiba dipenuhi kabut misteri ketika Melfi mulai berbisik tentang perasaannya pada sosok gadis misterius di kelas mereka. Pertempuran ego pun pecah: Melfi bersikeras menyembunyikan identitas sang gadis di balik huruf depan 'A' dan berakhiran 'A', memancing kepo luar biasa dari diri Gista. Tebakan liar pun meluncur silih berganti—apakah Agista, Ajizah, atau barangkali Amanda yang duduk di deretan belakang dekat jendela? Setiap sangkalan Melfi justru memicu tawa, membangun labirin teka-teki manis tempat mereka berdua sengaja membiarkan diri mereka tersesat.",
      stickyNote: "Clue Bab: Depannya A, belakangnya A, duduknya barisan belakang sebelah kiri! Dina/Clara? 🤫",
      moodTag: "rahasia mode"
    },
    {
      title: "Bab 3 — Kompensasi Inisial 'F'",
      subTitle: "Misi rahasia penukar identitas crush",
      narrative: "Negosiasi rahasia tingkat tinggi akhirnya digelar di sela-sela bertukar pesan. Gista yang cerdik menawarkan sebuah kesepakatan: ia rela melupakan janji masa lalu asalkan Melfi mau membeberkan inisial rahasia miliknya sendiri. Meluncurlah huruf sakti 'F' yang seketika membuat Melfi dilanda kebingungan hebat—mengingat barisan anak berinisial 'F' di kelas semuanya cenderung duduk merapat dekat tembok kelas. Hubungan timbal balik yang penuh canda ini menunjukkan betapa mahalnya harga sebuah petunjuk cinta monyet di masa SMP.",
      stickyNote: "Fakta: Inisial F di kelas bikin Melfi bingung karena semuanya duduk deket tembok! 😳",
      moodTag: "detektif dadakan"
    },
    {
      title: "Bab 4 — Poco M3 & Rusak Mati Total",
      subTitle: "Penyelidikan teknis tentang fastboot & tempat servis",
      narrative: "Buku harian ini merekam kecemasan yang tiba-tiba melanda ketika gawai Poco M3 milik Gista mendadak menyerah dan mati total usai digunakan untuk berselancar di TikTok. Bak seorang mekanik andal penuh perhatian, Melfi langsung mengambil alih penanganan darurat. Dari saran menekan tombol volume untuk memicu mode fastboot hingga merekomendasikan tempat servis terbaik milik ayahnya, Melfi menunjukkan bahwa kepedulian tidak melulu soal untaian kata romantis, melainkan hadir dalam wujud pertolongan teknis di saat-saat darurat.",
      stickyNote: "Info HP: Akhirnya HP-nya dibawa ayah ke tempat servis dan sorenya langsung menyala lagi. 🛠️",
      moodTag: "kepo mode"
    },
    {
      title: "Bab 5 — Rahasia Coklat Indri",
      subTitle: "Tuduhan cemburu yang disembunyikan lewat perantara",
      narrative: "Percikan kecemburuan yang disamarkan dengan rapi menyelinap masuk ketika Melfi mulai menanyakan kesukaan Indri terhadap cokelat, membawa-bawa nama Noval kelas tujuh sebagai dalih pengantar kado. Gista, dengan radar kecurigaannya yang tajam, justru langsung menodong balik Melfi: apakah sebenarnya ia sendiri yang menyimpan rasa pada Indri? Di bab ini, gengsi berbalut tawa menjadi tameng terbaik untuk menyembunyikan detak jantung yang mendadak tak karuan.",
      stickyNote: "Tebakan Jitu: Gista selalu pandai menjaga rahasia, termasuk rasa cemas yang tak beralasan.",
      moodTag: "salting tipis"
    },
    {
      title: "Bab 6 — Cowok Harus Mengalah Terus",
      subTitle: "Dua teka-teki yang sengit di sela-sela obrolan",
      narrative: "Sebuah perdebatan sengit namun menggemaskan terjadi ketika Gista terus mendesak Melfi untuk mengungkapkan nama aslinya tanpa sensor. Dalam kepasrahan yang manis, Melfi akhirnya merayu dengan sebuah teori universal: bahwa dalam konstelasi hubungan apa pun, laki-laki sejati memang ditakdirkan untuk selalu mengalah demi sang gadis. Di balik ketikan yang nampaknya bercanda, jarak antara bangku mereka di sudut gerobak impian perlahan-lahan mulai terkikis.",
      stickyNote: "Pesan: Laki-laki sejati harus mengalah terus biar hubungan tetap adek-kakak yang rukun! 🤛",
      moodTag: "salting tipis"
    },
    {
      title: "Bab 7 — PKN di Folio & Wajah Cantik",
      subTitle: "Pujian tulus yang memutus kemalasan tugas kelompok",
      narrative: "Tugas PKN kelompok yang ditulis di atas selembar kertas folio menjadi saksi bisu dari pujian paling legendaris dalam sejarah mereka. Di kala Gista mengeluh malas dan pusing memikirkan tugas akademis, Melfi tiba-tiba melontarkan kalimat tulus yang menghujam langsung ke jantung Gista: 'kamu tu cantik ya trus wajah mu itu keliatan Islamic'. Pujian tak terduga itu sukses merusak kestabilan jemari Gista, membuatnya tenggelam dalam gelombang salting yang tak tertolong lagi.",
      stickyNote: "Sertifikasi salting: ketikan Gista jadi kacau dan nggak bisa dikontrol saking senangnya. ✨",
      moodTag: "salting tipis"
    },
    {
      title: "Bab 8 — Gosip Kantin & Rumor Pacaran",
      subTitle: "Saat saling tatap berujung fitnah manis",
      narrative: "Aksi saling curi pandang dari balik cermin rias dan sudut bangku belakang akhirnya tidak lagi menjadi rahasia mereka berdua saja. Ketika Noval memergoki binar tatapan yang tak biasa itu, rumor tentang hubungan spesial mereka langsung menyebar luas hingga ke kantin sekolah. Ketakutan akan tatapan galak Pak Tedy atau kejaran Pak Mamat bercampur aduk dengan rasa senang yang membumbung tinggi, mengubah gosip sekolah menjadi melodi romansa terselubung.",
      stickyNote: "Keadaan: Takut didengar guru kejam pak Tedy atau pak Mamat, tapi di lubuk hati terdalam ada senang.",
      moodTag: "rahasia mode"
    },
    {
      title: "Bab 9 — Oshi No Ko & Hotspot Sekolah",
      subTitle: "Membagi kuota internet demi waifu impian",
      narrative: "Dunia pop kultur turut mewarnai kedekatan mereka ketika Gista dengan antusias merekomendasikan anime hits 'Oshi No Ko' beserta donghua megah 'Soul Land'. Demi membuktikan dirinya sebagai sosok pendukung nomor satu, Melfi rela membagikan kuota internetnya melalui tethering hotspot sekolah agar Gista bisa mabar dengan tenang. Namun, tragedi melanda ketika baru menginjak episode ketujuh Soul Land, kuota Melfi mendadak habis tak bersisa, meninggalkan tawa getir di balik perjuangan kuota cinta.",
      stickyNote: "Tragedi: Baru nonton 7 episode Soul Land, kuota jebol dan mood-nya ikutan anjlok. 😭",
      moodTag: "ramai lagi"
    },
    {
      title: "Bab 10 — Jeda yang Diam-diam Panjang",
      subTitle: "Saat impian mondok memisahkan percakapan",
      narrative: "Agustus 2024 menandai awal dari sebuah lembaran baru yang sunyi. Impian luhur untuk menuntut ilmu membimbing Gista untuk mengucapkan pamit, melangkah mantap menuju pondok pesantren di kota Gresik. Keheningan pelan-pelan menggantikan riuhnya notifikasi harian, menyisakan doa-doa hangat yang dikirimkan Melfi lewat seberang jarak. Di masa jeda yang panjang ini, mereka menyadari betapa banyaknya pengalaman berharga pertama kali yang telah mereka ukir bersama di sisa kelas sembilan.",
      stickyNote: "Catatan Rindu: Selamat jalan belahan jiwaku, semoga ingatan kelas 9 sisa SMP tetap abadi. 🕊️",
      moodTag: "jeda sebentar"
    },
    {
      title: "Bab 11 — Musibah Soklin & Kamar Rawat Inap",
      subTitle: "Kepanikan Melfi mendengar kabar dari seberang",
      narrative: "Keputusasaan dan rasa cemas meledak hebat di dada Melfi ketika sebuah kabar buruk berembus dari Gresik pada Oktober 2025. Gista dilarikan ke kamar rawat inap rumah sakit usai tak sengaja menelan cairan pembersih baju Soklin yang dikiranya air minum biasa. Jarak ratusan kilometer terasa menyiksa bagi Melfi yang hanya bisa mengirimkan untaian doa dan desakan cemas agar Gista lekas pulih. Bab ini melukiskan ketulusan yang sesungguhnya: saat rindu berubah menjadi rasa takut kehilangan yang mendalam.",
      stickyNote: "GWS: Menjaga kesehatan fisik dan psikis itu penting. Melfi selalu siap luangkan waktu. 🩹",
      moodTag: "jeda sebentar"
    },
    {
      title: "Bab 12 — Rejeki Anak Pondok & Panggilan Ayah",
      subTitle: "DANA Kaget 20K & 100K perpanjang kontrak",
      narrative: "Awal tahun 2026 menjadi panggung kembalinya keceriaan mereka yang sempat membeku. Melfi berinisiatif menghangatkan suasana dengan mengirimkan amplop virtual berupa DANA Kaget sebesar dua puluh ribu rupiah, yang secara ajaib bertambah menjadi seratus ribu rupiah keesokan harinya sebagai bentuk perpanjangan kontrak persahabatan jahil mereka. Gista yang tersentuh kemudian melahirkan panggilan legendaris: 'Ayah Melfin' dan 'Anak Angkat', sebuah dinamika peran kocak yang mengunci kehangatan persaudaraan rasa cinta.",
      stickyNote: "Sogokan Kontrak: Sogokan paling manjur agar dimaafkan dari segala kejahilan abang-abangan. 💸",
      moodTag: "ramai lagi"
    },
    {
      title: "Bab 13 — Mas Kawin 30 Milyar & Gerobak Martabak",
      subTitle: "Khayalan bisnis masa depan yang menggiurkan",
      narrative: "Khayalan masa depan mereka mendadak melambung tinggi tanpa batas saat mereka mulai berdiskusi tentang konsep pernikahan impian yang absurd. Gista dengan penuh canda menuntut mahar fantastis berupa 30 Miliar Dollar Zimbabwe beserta sertifikat tanah resmi, sementara Melfi membalas dengan rencana monopoli bisnis gerobak martabaknya dengan pembagian hasil keuntungan yang sangat berat sebelah. Di balik gurauan liar itu, ada harapan tersirat tentang pernikahan di masa depan.",
      stickyNote: "Strategi: Tingkat kesulitan temui bapak-ibunya Gista tergolong Very Hard. Butuh martabak! 🥞",
      moodTag: "ramai lagi"
    },
    {
      title: "Bab 14 — Nilai Hidup & Calon Guru BK",
      subTitle: "Ketulusan hati untuk mendidik moral para siswa",
      narrative: "Sisi dewasa Gista terpancar dengan begitu anggun ketika ia menjabarkan visi dan prinsip moralnya bila kelak berhasil menjadi seorang guru bimbingan konseling (BK). Menekankan pentingnya self-awareness, empati yang mendalam, kejujuran, dan kerendahan hati dalam mendidik moral siswa, ceramah hangat dari Gista sukses membuat Melfi terpukau. Di bab ini, Melfi menyadari bahwa gadis yang dahulu digodanya di jemputan sekolah kini telah tumbuh menjadi sosok wanita yang bijaksana.",
      stickyNote: "Aura BK: Calon guru BK yang lembut. Melfi merasa beruntung dapet didikan gratis tiap hari. 🎓",
      moodTag: "bab paling tebal"
    },
    {
      title: "Bab 15 — Dua Server & Tembok Perbedaan",
      subTitle: "Diskusi Tri-Tunggal Katolik dan aturan Al-Qur'an",
      narrative: "Bab ini membawa pembaca ke dalam ruang diskusi yang paling syahdu sekaligus pilu. Di balik tawa dan kejahilan sehari-hari, membentang sebuah jurang perbedaan keyakinan yang nyata. Melfi menceritakan tentang indahnya misa ekaristi di Gereja Katolik, sedangkan Gista memaparkan ketegasan hukum dalam Al-Qur'an. Mereka menyadari bahwa mereka berjalan di atas dua server yang berbeda, terhalang oleh restu bumi dan langit, namun memilih untuk menghadapi perbedaan itu dengan saling menghargai secara dewasa.",
      stickyNote: "Keyakinan: Peluang bersatu terhalang restu dan dogma, tapi mereka tetap memilih berjuang. 🕯️",
      moodTag: "bab paling tebal"
    },
    {
      title: "Bab 16 — Cegil Era & Selamat Malam Gantengku",
      subTitle: "Surat perpisahan manis sebelum kembali balpon",
      narrative: "Mei 2026 menjadi penutup klimaks sekaligus surat pengantar rindu sebelum Gista kembali mendekam di balik bilik suci pondok pesantren. Notifikasi seakan tidak pernah berhenti menyala selama dua puluh empat jam penuh, hingga akhirnya pertahanan Gista runtuh dan melahirkan pengakuan 'Cegil' yang paling dinanti: 'selamat malam gantengku, sayangku, cintaku'. Buku kenangan dari barisan chat selama empat tahun penuh tawa dan rindu ini akhirnya ditutup sementara, menanti lembaran berikutnya ditulis usai kepulanganmu.",
      stickyNote: "Satu Tahun Lagi: Janji setia saling menunggu sampai lulus. Cerita tentang kita belum selesai. 🕊️",
      moodTag: "sebelum balik pondok"
    }
  ];

  return chapterMetadata.map((meta, i) => {
    return {
      id: i + 1,
      title: meta.title,
      subTitle: meta.subTitle,
      period: getPeriodStr(buckets[i], "Februari 2023"),
      narrative: meta.narrative,
      messages: buckets[i],
      stickyNote: meta.stickyNote,
      moodTag: meta.moodTag
    };
  });
}
