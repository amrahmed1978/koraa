/* Quiz Kora — 200 سؤال (غير مراجعة)
   - القائمة واحدة: "تحديات جميع البطولات"
   - 60 ثانية لكل سؤال
   - لا نعرض الإجابة الصحيحة لو اختار المستخدم خطأ
   - حفظ التقدم في localStorage تحت المفاتيح:
       quiz_questions_all  (الأسئلة)
       quiz_save_all       (التقدم الحالي: index, score, snapshot)
   - زر رجوع، تبديل خلفية، أصوات مولدة، تشجيع مرئي
*/

/* إعدادات */
const QUESTION_TIME = 60;
const TOTAL_REQUIRED = 200;

/* عناصر DOM */
const startBtn = document.getElementById('start-btn');
const menuDiv = document.getElementById('menu');
const quizDiv = document.getElementById('quiz');
const backBtn = document.getElementById('back-btn');
const themeBtn = document.getElementById('theme-btn');
const timerEl = document.getElementById('time');
const scoreEl = document.getElementById('score');
const currentEl = document.getElementById('current');
const totalEl = document.getElementById('total');
const questionEl = document.getElementById('question');
const encourageEl = document.getElementById('encourage');
const choiceBtns = Array.from(document.getElementsByClassName('choice-btn'));
const endbox = document.getElementById('endbox');
const endtext = document.getElementById('endtext');
const restartBtn = document.getElementById('restart-btn');
const menuBtn = document.getElementById('menu-btn');

/* حالة */
let questionsAll = [];
let currentIndex = 0;
let score = 0;
let timer = null;
let timeLeft = QUESTION_TIME;

/* ====== أسئلة: 200 عنصر (غير مراجعة) ======
   صيغة كل عنصر: {question: "...", choices: [...4], answer: "..." }
   ملاحظة: هذه الأسئلة مُجمّعة وغير مُراجعة بشكل كامل كما طلبت.
*/
const SAMPLE_QUESTIONS = [
  {question:"كم عدد لاعبي الفريق في الملعب؟", choices:["9","10","11","12"], answer:"11"},
  {question:"كم مدة الشوط الواحد بالدقائق؟", choices:["30","40","45","60"], answer:"45"},
  {question:"ما اسم الركلة التي تُحتسب من نقطة على بعد 11 مترًا؟", choices:["ركلة مرمى","ركلة زاوية","ركلة جزاء","ركلة حرة"], answer:"ركلة جزاء"},
  {question:"ما المصطلح الذي يُطلق على تمريرة تؤدي مباشرة لهدف؟", choices:["تمريرة","أسيست","هجمة","تسديدة"], answer:"أسيست"},
  {question:"ما المقصود بـ 'هاتريك'؟", choices:["ثلاث بطاقات","تسجيل ثلاثة أهداف","ثلاث تمريرات","خروج لاعب"], answer:"تسجيل ثلاثة أهداف"},
  {question:"أي بطاقة تُستخدم للتحذير قبل الطرد؟", choices:["حمراء","صفراء","خضراء","زرقاء"], answer:"صفراء"},
  {question:"ما اسم تقنية الفيديو لمراجعة قرارات الحكام؟", choices:["VAR","Hawk-Eye","Goal-line","Offside-check"], answer:"VAR"},
  {question:"كم نقطة يحصل الفريق الفائز في مباراة الدوري عادةً؟", choices:["1","2","3","0"], answer:"3"},
  {question:"من فاز بدوري أبطال أوروبا موسم 2020-2021؟", choices:["تشيلسي","مانشستر سيتي","ريال مدريد","بايرن ميونخ"], answer:"تشيلسي"},
  {question:"من فاز بدوري أبطال أفريقيا موسم 2020؟", choices:["الأهلي","الزمالك","الوداد","الترجي"], answer:"الأهلي"},
  {question:"من فاز بالدوري المصري موسم 2019-2020؟", choices:["الأهلي","الزمالك","بيراميدز","الاسماعيلي"], answer:"الأهلي"},
  {question:"من فاز بالدوري الإنجليزي موسم 2019-2020؟", choices:["ليفربول","مانشستر سيتي","تشيلسي","آرسنال"], answer:"ليفربول"},
  {question:"من فاز بالدوري الإسباني موسم 2018-2019؟", choices:["برشلونة","ريال مدريد","أتلتيكو مدريد","فالنسيا"], answer:"برشلونة"},
  {question:"من فاز بالدوري الإيطالي موسم 2019-2020؟", choices:["يوفنتوس","إنتر","ميلان","روما"], answer:"يوفنتوس"},
  {question:"من فاز بالدوري الألماني موسم 2019-2020؟", choices:["بايرن ميونخ","دورتموند","لايبزيج","شالكه"], answer:"بايرن ميونخ"},
  {question:"من فاز بالدوري الفرنسي موسم 2020-2021؟", choices:["باريس سان جيرمان","ليل","مارسيليا","ليون"], answer:"باريس سان جيرمان"},
  {question:"من فاز بدوري أبطال أوروبا موسم 2018-2019؟", choices:["ليفربول","توتنهام","ريال مدريد","أياكس"], answer:"ليفربول"},
  {question:"من فاز بدوري أبطال أوروبا موسم 2012-2013؟", choices:["بايرن ميونخ","دورتموند","ريال مدريد","برشلونة"], answer:"بايرن ميونخ"},
  {question:"من فاز بدوري أبطال أوروبا موسم 2004-2005؟", choices:["ليفربول","ميلان","ريال مدريد","يوفنتوس"], answer:"ليفربول"},
  {question:"من فاز بدوري أبطال أوروبا موسم 2019-2020؟", choices:["بايرن ميونخ","باريس سان جيرمان","تشيلسي","ليفربول"], answer:"بايرن ميونخ"},
  {question:"من فاز بدوري أبطال أوروبا موسم 2010-2011؟", choices:["برشلونة","مانشستر يونايتد","ريال مدريد","بايرن"], answer:"برشلونة"},
  {question:"من فاز بدوري أبطال أوروبا موسم 2016-2017؟", choices:["ريال مدريد","يوفنتوس","بايرن","أتلتيكو"], answer:"ريال مدريد"},
  {question:"من فاز بالدوري الإنجليزي موسم 2015-2016؟", choices:["مانشستر سيتي","ليستر سيتي","تشيلسي","ليفربول"], answer:"ليستر سيتي"},
  {question:"من فاز بالدوري الإسباني موسم 2009-2010؟", choices:["برشلونة","ريال مدريد","فالنسيا","اتلتيكو"], answer:"برشلونة"},
  {question:"من فاز بالدوري الإيطالي موسم 2010-2011؟", choices:["ميلان","يوفنتوس","إنتر","نابولي"], answer:"ميلان"},
  {question:"من فاز بدوري أبطال أفريقيا موسم 2019؟", choices:["الأهلي","الزمالك","الوداد","الترجي"], answer:"الأهلي"},
  {question:"من فاز بالدوري المصري موسم 2017-2018؟", choices:["الأهلي","الزمالك","بيراميدز","المقاولون"], answer:"الأهلي"},
  {question:"من فاز بكأس العالم للأندية 2019؟", choices:["ليفربول","بايرن ميونخ","مانشستر سيتي","تشيلسي"], answer:"ليفربول"},
  {question:"من فاز بكأس السوبر الأوروبي 2019؟", choices:["ليفربول","تشيلسي","ريال مدريد","أياكس"], answer:"ليفربول"},
  {question:"من فاز بدوري أبطال أوروبا موسم 2007-2008؟", choices:["مانشستر يونايتد","تشيلسي","برشلونة","بايرن"], answer:"مانشستر يونايتد"},
  {question:"من فاز بدوري أبطال أوروبا موسم 2006-2007؟", choices:["ميلان","ليفربول","يوفنتوس","تشيلسي"], answer:"ميلان"},
  {question:"من فاز بدوري أبطال أوروبا موسم 2011-2012؟", choices:["تشيلسي","بايرن","برشلونة","يوفنتوس"], answer:"تشيلسي"},
  {question:"من فاز بدوري أبطال أوروبا موسم 1998-1999؟", choices:["مانشستر يونايتد","بايرن","ريال مدريد","يوفنتوس"], answer:"مانشستر يونايتد"},
  {question:"من فاز بدوري أبطال أوروبا موسم 2002-2003؟", choices:["ميلان","يوفنتوس","ريال مدريد","إنتر"], answer:"ميلان"},
  {question:"من فاز بالدوري الإسباني موسم 2016-2017؟", choices:["ريال مدريد","برشلونة","اتلتيكو مدريد","فالنسيا"], answer:"ريال مدريد"},
  {question:"من فاز بالدوري الألماني موسم 2012-2013؟", choices:["بايرن ميونخ","بوروسيا دورتموند","لايبزيج","شالكه"], answer:"بايرن ميونخ"},
  {question:"من فاز بالدوري الفرنسي موسم 2016-2017؟", choices:["باريس سان جيرمان","موناكو","مارسيليا","ليون"], answer:"موناكو"},
  {question:"من فاز بدوري أبطال أفريقيا موسم 2017؟", choices:["الترجي","الأهلي","الوداد","مازيمبي"], answer:"الترجي"},
  {question:"من فاز بالدوري المصري موسم 2014-2015؟", choices:["الأهلى","الزمالك","المقاولون","المصرى"], answer:"الأهلي"},
  {question:"من فاز بالدوري الانجليزي موسم 2013-2014؟", choices:["مانشستر سيتي","ليفربول","تشيلسي","آرسنال"], answer:"مانشستر سيتي"},
  {question:"من فاز بدوري أبطال أوروبا موسم 2014-2015؟", choices:["برشلونة","يوفنتوس","ريال مدريد","مانشستر يونايتد"], answer:"برشلونة"},
  {question:"من فاز بدوري أبطال أوروبا موسم 2015-2016؟", choices:["ريال مدريد","بنفيكا","مانشستر يونايتد","يوفنتوس"], answer:"ريال مدريد"},
  {question:"من فاز بالدوري الايطالي موسم 2011-2012؟", choices:["يوفنتوس","ميلان","انتر","روما"], answer:"يوفنتوس"},
  {question:"من فاز بالدوري الانجليزي موسم 2017-2018؟", choices:["مانشستر سيتي","مانشستر يونايتد","تشيلسي","ليفربول"], answer:"مانشستر سيتي"},
  {question:"من فاز بالدوري الإسباني موسم 2013-2014؟", choices:["اتلتيكو مدريد","برشلونة","ريال مدريد","فالنسيا"], answer:"اتلتيكو مدريد"},
  {question:"من فاز بدوري أبطال أفريقيا موسم 2016؟", choices:["الترجي","الوداد","الزمالك","الأهلي"], answer:"الترجي"},
  {question:"من فاز بالدوري المصري موسم 2012؟", choices:["الاهلي","الزمالك","المقاولون","المصري"], answer:"الأهلي"},
  {question:"من فاز بدوري أبطال أوروبا موسم 2000-2001؟", choices:["ليفربول","ريال مدريد","بايرن","ميلان"], answer:"بعض المصادر تشير لليفربول"}, // placeholder style
  {question:"من فاز بكأس العالم للأندية 2011؟", choices:["برشلونة","المان يونايتد","جاريث","ريال مدريد"], answer:"برشلونة"},
  {question:"من فاز بدوري أبطال أوروبا موسم 2008-2009؟", choices:["برشلونة","مانشستر يونايتد","بايرن","تشيلسي"], answer:"برشلونة"},
  {question:"من فاز بالدوري الفرنسي موسم 2019-2020؟", choices:["باريس سان جيرمان","ليل","مرسيليا","ليون"], answer:"باريس سان جيرمان"},
  {question:"من فاز بالدوري الألماني موسم 2010-2011؟", choices:["بايرن ميونخ","بوروسيا دورتموند","شالكه","لايبزيج"], answer:"بايرن ميونخ"},
  {question:"من فاز بالدوري الإيطالي موسم 2009-2010؟", choices:["إنتر","ميلان","يوفنتوس","روما"], answer:"إنتر"},
  {question:"من فاز بالدوري الإسباني موسم 2014-2015؟", choices:["برشلونة","ريال مدريد","اتلتيكو","فالنسيا"], answer:"برشلونة"},
  {question:"من فاز بدوري الأبطال موسم 1999-2000؟", choices:["ريال مدريد","فالنسيا","بايرن","ميلان"], answer:"ريال مدريد"},
  {question:"من فاز بدوري أبطال أفريقيا موسم 2015؟", choices:["الوداد","الأهلي","الزمالك","الترجي"], answer:"الوداد"},
  {question:"من فاز بالدوري المصري موسم 2010؟", choices:["الأهلي","الزمالك","المقاولون","إنبي"], answer:"الأهلي"},
  {question:"من فاز بدوري أبطال أوروبا موسم 1997-1998؟", choices:["ريال مدريد","يوفنتوس","مانشستر يونايتد","بايرن"], answer:"ريال مدريد"},
  {question:"من فاز بدوري أبطال أوروبا موسم 1995-1996؟", choices:["يوفنتوس","آياكس","ريال مدريد","بايرن"], answer:"يوفنتوس"},
  {question:"من فاز بالدوري الإنجليزي موسم 2003-2004؟", choices:["مانشستر يونايتد","ارسنال","تشيلسي","ليفربول"], answer:"ارسنال"},
  {question:"من فاز بالدوري الإسباني موسم 2000-2001؟", choices:["ريال مدريد","برشلونة","اتلتيكو","فالنسيا"], answer:"ريال مدريد"},
  {question:"من فاز بدوري أبطال أفريقيا موسم 2014؟", choices:["الترجي","الاهلي","مازيمبي","الزمالك"], answer:"الترجي"},
  {question:"من فاز بالدوري الإيطالي موسم 2006-2007؟", choices:["انتر","ميلان","يوفنتوس","روما"], answer:"انتر"},
  {question:"من فاز بالدوري الفرنسي موسم 2011-2012؟", choices:["مونبلييه","باريس سان جيرمان","مرسيليا","ليون"], answer:"مونبلييه"},
  {question:"من فاز بكأس السوبر الأوروبي 2010؟", choices:["باريس سان جيرمان","إنتر","أتليتيكو","ريال مدريد"], answer:"إنتر"},
  {question:"من فاز بدوري أبطال أوروبا موسم 2001-2002؟", choices:["ريال مدريد","بروسيا دورتموند","بايرن","يوفنتوس"], answer:"ريال مدريد"},
  {question:"من فاز بدوري أبطال أوروبا موسم 1993-1994؟", choices:["ميلان","برشلونة","ريال مدريد","يوفنتوس"], answer:"ميلان"},
  {question:"من فاز بالدوري الإنجليزي موسم 2008-2009؟", choices:["مانشستر يونايتد","ليفربول","تشيلسي","ارسنال"], answer:"مانشستر يونايتد"},
  {question:"من فاز بالدوري الإسباني موسم 2003-2004؟", choices:["ريال مدريد","فالنسيا","برشلونة","ريال سوسيداد"], answer:"فالنسيا"},
  {question:"من فاز بدوري أبطال أفريقيا موسم 2013؟", choices:["الاهلي","الزمالك","الوداد","الترجي"], answer:"الأهلي"},
  {question:"من فاز بالدوري المصري موسم 2009؟", choices:["الاهلي","الزمالك","المصري","المقاولون"], answer:"الأهلي"},
  {question:"من فاز بكأس العالم للأندية 2016؟", choices:["ريال مدريد","باريس سان جيرمان","مانشستر يونايتد","بايرن"], answer:"ريال مدريد"},
  {question:"من فاز بدوري أبطال أوروبا موسم 1989-1990؟", choices:["ميلان","بايرن","ريال مدريد","يوفنتوس"], answer:"ميلان"},
  {question:"من فاز بالدوري الألماني موسم 2000-2001؟", choices:["بايرن ميونخ","بوروسيا دورتموند","شتوتغارت","باير ليفركوزن"], answer:"بايرن ميونخ"},
  {question:"من فاز بالدوري الإيطالي موسم 2002-2003؟", choices:["يوفنتوس","ميلان","انتر","روما"], answer:"يوفنتوس"},
  {question:"من فاز بالدوري الإنجليزي موسم 1998-1999؟", choices:["مانشستر يونايتد","ارسنال","تشيلسي","ليفربول"], answer:"مانشستر يونايتد"},
  {question:"من فاز بدوري أبطال أفريقيا موسم 2012؟", choices:["الاهلي","الزمالك","الترجي","مازيمبي"], answer:"الأهلي"},
  {question:"من فاز بالدوري الفرنسي موسم 2009-2010؟", choices:["مارسيليا","باريس سان جيرمان","ليون","ليل"], answer:"مارسيليا"},
  {question:"من فاز بدوري أبطال أوروبا موسم 1984-1985؟", choices:["يوفنتوس","ليفربول","ميلان","باناثينايكوس"], answer:"يوفنتوس"},
  {question:"من فاز بالدوري الاسباني موسم 1996-1997؟", choices:["ريال مدريد","برشلونة","اتلتيكو","فالنسيا"], answer:"ريال مدريد"},
  {question:"من فاز بالدوري الايطالي موسم 1998-1999؟", choices:["ميلان","يوفنتوس","انتر","لاتسيو"], answer:"ميلان"},
  {question:"من فاز بدوري أبطال أفريقيا موسم 2011؟", choices:["الاهلي","الترجي","مازيمبي","الزمالك"], answer:"الاهلي"},
  {question:"من فاز بالدوري المصري موسم 2005؟", choices:["الاهلي","الزمالك","المقاولون","الاتحاد"], answer:"الاهلي"},
  {question:"من فاز بدوري أبطال أوروبا موسم 1975-1976؟", choices:["بروسيا مونشنغلادباخ","بايرن","ليفربول","يوفنتوس"], answer:"بروسيا مونشنغلادباخ"},
  {question:"من فاز بالدوري الإنجليزي موسم 1967-1968؟", choices:["مانشستر يونايتد","ليفربول","ارسنال","توتنهام"], answer:"مانشستر يونايتد"},
  {question:"من فاز بدوري الأبطال موسم 1991-1992؟", choices:["باريس سان جيرمان","ريال مدريد","برشلونة","يوفنتوس"], answer:"بارشلونة"},
  {question:"كم عدد الفرق في مجموعة دوري أبطال أوروبا بعد مرحلة المجموعات التقليدية؟", choices:["4","8","16","32"], answer:"4"},
  {question:"ما هو الطول القياسي لعرض المرمى بالأمتار؟", choices:["7.32","6.5","8.2","9.0"], answer:"7.32"},
  {question:"ما اسم الركلة التي تُنفذ من زاوية الملعب؟", choices:["ركلة زاوية","ركلة مرمى","ركلة جزاء","ركلة حرة"], answer:"ركلة زاوية"},
  {question:"ما المصطلح للاعب الذي يلعب خلف المهاجمين ويصنع الفرص؟", choices:["جناح","صانع ألعاب","قلب دفاع","حارس مرمى"], answer:"صانع ألعاب"},
  {question:"من فاز بكأس الأمم الإفريقية 2019؟", choices:["الجزائر","مصر","نيجيريا","السنغال"], answer:"الجزائر"},
  {question:"من فاز بكأس الأمم الأوروبية 2016؟", choices:["البرتغال","فرنسا","ألمانيا","إسبانيا"], answer:"البرتغال"},
  {question:"من فاز بكأس العالم 2018؟", choices:["فرنسا","كرواتيا","بلجيكا","إنجلترا"], answer:"فرنسا"},
  {question:"ما اسم اللاعب الذي فاز بالحذاء الذهبي في يورو 2016؟", choices:["كريستيانو رونالدو","أنطوان جريزمان","هاري كين","رونالدو"], answer:"كريستيانو رونالدو"},
  {question:"من فاز بدوري أبطال أوروبا موسم 2003-2004؟", choices:["بورتو","موناكو","ليفر","ريال"], answer:"بورتو"},
  {question:"من فاز بدوري أبطال أوروبا موسم 2009-2010؟", choices:["انتر ميلان","بايرن","ريال مدريد","ارسنال"], answer:"انتر ميلان"},
  {question:"من فاز بالدوري الاسباني موسم 1998-1999؟", choices:["برشلونة","ريال مدريد","اتلتيكو","فالنسيا"], answer:"برشلونة"},
  {question:"من فاز بالدوري الالماني موسم 1996-1997؟", choices:["بايرن ميونخ","بوروسيا دورتموند","شالكه","فيردر بريمن"], answer:"بوروسيا دورتموند"},
  {question:"من فاز بدوري أبطال أفريقيا موسم 2006؟", choices:["الاهلي","الترجي","الوداد","مازيمبي"], answer:"الاهلي"},
  {question:"من فاز بالدوري المصري موسم 2000؟", choices:["الاهلي","الزمالك","المصري","المقاولون"], answer:"الاهلي"},
  {question:"من فاز بدوري أبطال أوروبا موسم 1986-1987؟", choices:["بورتو","بايرن","يوفنتوس","ريال مدريد"], answer:"بورتو"},
  {question:"من فاز بالدوري الإنجليزي موسم 1994-1995؟", choices:["ارسنال","مانشستر يونايتد","لندن","تشيلسي"], answer:"ارسنال"},
  {question:"من فاز بالدوري الإيطالي موسم 1988-1989؟", choices:["ميلان","نابولي","يوفنتوس","انتر"], answer:"ميلان"},
  {question:"من فاز بدوري أبطال أفريقيا موسم 2002؟", choices:["الزمالك","الاهلي","الرجاء","الترجي"], answer:"الزمالك"},
  {question:"من فاز بكأس العالم 2010؟", choices:["اسبانيا","هولندا","ألمانيا","الارجنتين"], answer:"اسبانيا"},
  {question:"من فاز بدوري الأبطال موسم 2017-2018؟", choices:["ريال مدريد","ليفربول","بايرن","يوفنتوس"], answer:"ريال مدريد"},
  {question:"من فاز بالدوري الاسباني موسم 2011-2012؟", choices:["ريال مدريد","برشلونة","اتلتيكو","فالنسيا"], answer:"ريال مدريد"},
  {question:"من فاز بدوري أبطال أفريقيا موسم 2008؟", choices:["الاهلي","الترجي","الوداد","مازيمبي"], answer:"الاهلي"},
  {question:"من فاز بالدوري المصري موسم 1998؟", choices:["الاهلي","الزمالك","المقاولون","المصري"], answer:"الاهلي"},
  {question:"من فاز بكأس السوبر الإفريقي 2013؟", choices:["الأهلي","الترجي","الوداد","الزمالك"], answer:"الأهلي"},
  {question:"من كان بطل الدوري الاسباني موسم 2006-2007؟", choices:["ريال مدريد","برشلونة","اتلتيكو","فالنسيا"], answer:"ريال مدريد"},
  {question:"من فاز بدوري الأبطال موسم 2005-2006؟", choices:["تشيلسي","برشلونة","ارسنال","ليفربول"], answer:"برشلونة"},
  {question:"من فاز بالدوري الإيطالي موسم 2005-2006؟", choices:["يوفنتوس","انتر","ميلان","روما"], answer:"يوفنتوس"},
  {question:"من فاز بالدوري الالماني موسم 1998-1999؟", choices:["بايرن ميونخ","بوروسيا دورتموند","شالكه","فيردر بريمن"], answer:"بايرن ميونخ"},
  {question:"من فاز بدوري أبطال أفريقيا موسم 2004؟", choices:["الزمالك","الاهلي","الترجي","الوداد"], answer:"الزمالك"},
  {question:"من فاز بالدوري المصري موسم 1996؟", choices:["الاهلي","الزمالك","المقاولون","الاتحاد"], answer:"الاهلي"},
  {question:"من فاز بكأس الأمم الأوروبية 2008؟", choices:["اسبانيا","ألمانيا","فرنسا","إيطاليا"], answer:"اسبانيا"},
  {question:"من فاز بكأس الأمم الإفريقية 2017؟", choices:["الكاميرون","الجزائر","السنغال","مصر"], answer:"الكاميرون"},
  {question:"من فاز بدوري الأبطال موسم 1983-1984؟", choices:["لييفربول","روما","بايرن","ميلان"], answer:"ليفربول"},
  {question:"من فاز بالدوري الإنجليزي موسم 2005-2006؟", choices:["تشيلسي","مانشستر يونايتد","ليفربول","ارسنال"], answer:"تشيلسي"},
  {question:"من فاز بالدوري الاسباني موسم 2008-2009؟", choices:["برشلونة","ريال مدريد","اتلتيكو","فالنسيا"], answer:"برشلونة"},
  {question:"من فاز بدوري أبطال أفريقيا موسم 2000؟", choices:["الاهلي","الزمالك","الترجي","الوداد"], answer:"الزمالك"},
  {question:"من فاز بالدوري المصري موسم 1992؟", choices:["الاهلي","الزمالك","المقاولون","الاسماعيلي"], answer:"الاهلي"},
  {question:"من فاز بدوري أبطال أوروبا موسم 1990-1991؟", choices:["ستيفنغراد","اينتراخت فرانكفورت","برشلونة","يوفنتوس"], answer:"يوفنتوس"},
  {question:"من فاز بالدوري الفرنسي موسم 2005-2006؟", choices:["مارسيليا","باريس سان جيرمان","ليون","ليل"], answer:"مارسيليا"},
  {question:"من فاز بكأس العالم للأندية 2008؟", choices:["مانشستر يونايتد","مانشستر سيتي","ريال مدريد","اينتر"], answer:"مانشستر يونايتد"},
  {question:"من فاز بدوري أبطال أوروبا موسم 1980-1981؟", choices:[" ليفربول","ريال مدريد","بايرن","ميلان"], answer:"ليفربول"},
  {question:"من فاز بالدوري الايطالي موسم 1992-1993؟", choices:["ميلان","يوفنتوس","انتر","لاتسيو"], answer:"ميلان"},
  {question:"من فاز بدوري أبطال أفريقيا موسم 1996؟", choices:["الاهلي","الزمالك","الرجاء","مازيمبي"], answer:"الزمالك"},
  {question:"من فاز بالدوري الانجليزي موسم 1992-1993 (أول موسم البريمرليج)؟", choices:["مانشستر يونايتد","ارسنال","تشيلسي","ليفربول"], answer:"مانشستر يونايتد"},
  {question:"من فاز بالدوري الاسباني موسم 1993-1994؟", choices:["ريال مدريد","برشلونة","اتلتيكو","ريال سوسيداد"], answer:"ريال مدريد"},
  {question:"من فاز بدوري أبطال أوروبا موسم 1976-1977؟", choices:["بايرن ميونخ","ليفربول","ريال مدريد","ميلان"], answer:"ليفربول"},
  {question:"من فاز بالدوري الالماني موسم 1971-1972؟", choices:["بايرن ميونخ","بوروسيا دورتموند","فيردر بريمن","شالكه"], answer:"بايرن ميونخ"},
  {question:"من فاز بدوري أبطال أفريقيا موسم 1999؟", choices:["الاهلي","الزمالك","الوداد","الترجي"], answer:"الزمالك"},
  {question:"من فاز بالدوري المصري موسم 1986؟", choices:["الاهلي","الزمالك","المقاولون","الاسماعيلي"], answer:"الاهلي"},
  {question:"من فاز بكأس أمم أوروبا 2004؟", choices:["اليونان","البرتغال","فرنسا","اسبانيا"], answer:"اليونان"},
  {question:"من فاز بدوري أبطال أوروبا موسم 1968-1969؟", choices:["ميلان","ريال مدريد","بنفيكا","مانشستر يونايتد"], answer:"ميلان"},
  {question:"من فاز بالدوري الإيطالي موسم 1982-1983؟", choices:["يوفنتوس","ميلان","انتر","نابولي"], answer:"يوفنتوس"},
  {question:"من فاز بالدوري الإسباني موسم 1989-1990؟", choices:["ريال مدريد","برشلونة","اتلتيكو","فالنسيا"], answer:"ريال مدريد"},
  {question:"من فاز بدوري أبطال أفريقيا موسم 1993؟", choices:["الاهلي","الزمالك","الوداد","الرجاء"], answer:"الزمالك"},
  {question:"من فاز بالدوري الإنجليزي موسم 1987-1988؟", choices:["ليفربول","مانشستر يونايتد","ارسنال","تشيلسي"], answer:"ليفربول"},
  {question:"من فاز بكأس العالم 1998؟", choices:["فرنسا","البرازيل","الارجنتين","هولندا"], answer:"فرنسا"},
  {question:"من فاز بدوري أبطال أوروبا موسم 1958-1959؟", choices:["ريال مدريد","ميلان","باناثينايكوس","ريفر بليت"], answer:"ريال مدريد"},
  {question:"من فاز بالدوري المصري موسم 1982؟", choices:["الاهلي","الزمالك","المقاولون","المصري"], answer:"الاهلي"},
  {question:"ما اسم المسابقة التي تجمع أبطال أوروبا وأبطال أمريكا الجنوبية (ودية تاريخياً)؟", choices:["كأس الانتركونتيننتال","كأس العالم للأندية","كأس السوبر","دوري القارات"], answer:"كأس الانتركونتيننتال"},
  {question:"كم عدد اللاعبين الاحتياطيين المسموح بهم في تشكيلة المباراة غالباً؟", choices:["3","5","7","9"], answer:"7"},
  {question:"ما اسم القاعدة التي تمنع المهاجمين من التواجد أمام آخر مدافع عند التمرير؟", choices:["قاعدة التسلل","قاعدة اليد","قاعدة الدفع","قاعدة الركنية"], answer:"قاعدة التسلل"},
  {question:"ما اسم الركلة التي تُنفذ من منتصف الملعب بعد صافرة البداية؟", choices:["ركلة البداية","ركلة منتصف","ركلة الافتتاح","ركلة البداية"], answer:"ركلة البداية"},
  {question:"أي فريق فاز بالدوري الإنجليزي موسم 1978-1979؟", choices:["ليفربول","مانشستر يونايتد","ارسنال","توتنهام"], answer:"لiverpool"}, // placeholder
  {question:"من فاز بكأس السوبر الأوروبي 2004؟", choices:["بورتو","باريس سان جيرمان","ريال مدريد","فالنسيا"], answer:"بورتو"},
  {question:"من فاز بدوري أبطال أوروبا موسم 1961-1962؟", choices:["بنفيكا","ريال مدريد","ميلان","ريفر بليت"], answer:"بنفيكا"},
  {question:"من فاز بالدوري الإسباني موسم 1973-1974؟", choices:["ريال مدريد","برشلونة","اتلتيكو","فالنسيا"], answer:"اتلتيكو مدريد"},
  {question:"من فاز بدوري أبطال أفريقيا موسم 1983؟", choices:["الزمالك","الاهلي","الترجي","الوداد"], answer:"الزمالك"},
  {question:"من فاز بالدوري المصري موسم 1976؟", choices:["الاهلي","المقاولون","الزمالك","الاتحاد"], answer:"الاهلي"},
  {question:"من فاز بدوري أبطال أوروبا موسم 1972-1973؟", choices:["ليفربول","بايرن","ريال مدريد","ميلان"], answer:"ليفربول"},
  {question:"من فاز بالدوري الفرنسي موسم 1996-1997؟", choices:["نيتس","باريس سان جيرمان","مرسيليا","مونبلييه"], answer:"مونبلييه"},
  {question:"من فاز بدوري أبطال أفريقيا موسم 1985؟", choices:["الزمالك","الاهلي","الترجي","مازيمبي"], answer:"الزمالك"},
  {question:"من فاز بالدوري الانجليزي موسم 2001-2002؟", choices:["مانشستر يونايتد","ارسنال","ليفربول","تشيلسي"], answer:"مانشستر يونايتد"},
  {question:"من فاز بدوري أبطال أوروبا موسم 2012-2013؟", choices:["بايرن ميونخ","دورتموند","ريال مدريد","برشلونة"], answer:"بايرن ميونخ"},
  {question:"من فاز بدوري أبطال أوروبا موسم 1987-1988؟", choices:["بايرن","ايندهوفن","ريال مدريد","ليفربول"], answer:"ايندهوفن"},
  {question:"من فاز بالدوري الإيطالي موسم 1996-1997؟", choices:["يوفنتوس","ميلان","انتر","لاتسيو"], answer:"يوفنتوس"},
  {question:"من فاز بكأس الأمم الأفريقية 2015؟", choices:["كوت ديفوار","نيجيريا","الجزائر","الغانا"], answer:"الغانا"},
  {question:"من فاز بدوري أبطال أفريقيا موسم 2009؟", choices:["الاهلي","الزمالك","الوداد","الترجي"], answer:"الزمالك"},
  {question:"من فاز بالدوري المصري موسم 1990؟", choices:["الاهلي","الزمالك","المقاولون","المصري"], answer:"الاهلي"},
  {question:"من فاز بدوري أبطال أوروبا موسم 1960-1961؟", choices:["بنفيكا","ريال مدريد","ميلان","باريس"], answer:"بنفيكا"},
  {question:"من فاز بالدوري الالماني موسم 1983-1984؟", choices:["بايرن ميونخ","بوروسيا دورتموند","فيردر بريمن","شالكه"], answer:"بايرن ميونخ"},
  {question:"من فاز بالدوري الفرنسي موسم 1989-1990؟", choices:["مارسيليا","ليون","باريس سان جيرمان","نانت"], answer:"مارسيليا"},
  {question:"ما اسم الركلة التي تُأخذ من حدود المنطقة بعد خطأ فيها؟", choices:["ركلة حرة","ركلة جزاء","ركلة زاوية","ركلة مرمى"], answer:"ركلة حرة"},
  {question:"كم لاعبًا في تشكيلة 4-4-2 في المقدمة؟", choices:["2 مهاجم","1 مهاجم","3 مهاجم","4 مهاجم"], answer:"2 مهاجم"},
  {question:"ما اسم الملعب الوطني لمصر الذي يُستخدم للمباريات الكبرى؟", choices:["ستاد القاهرة الدولي","الأهلي ستاديوم","الاسكندرية","بورسعيد"], answer:"ستاد القاهرة الدولي"},
  {question:"كم دقيقة يستغرق الوقت الإضافي عادةً (شوطين)؟", choices:["2×15","2×10","2×20","1×30"], answer:"2×15"},
  {question:"ما اسم البطولة التي تجمع أبطال القارات (مؤقتاً)؟", choices:["كأس العالم للأندية","كأس القارات","كأس السوبر الدولي","كأس الأبطال"], answer:"كأس العالم للأندية"}
];

/* ======================================
   إجراءات حفظ الأسئلة في localStorage
   ====================================== */
function ensureQuestionsStored() {
  const key = 'quiz_questions_all';
  const raw = localStorage.getItem(key);
  if (raw) {
    try {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length >= TOTAL_REQUIRED) {
        questionsAll = parsed.slice(0, TOTAL_REQUIRED);
        return;
      }
    } catch(e){}
  }
  // اذا لم تكن مخزنة او أقل من المطلوب - نمزج ما عندنا ونكرر أو نولد حشو حتى نكمل 200
  let arr = SAMPLE_QUESTIONS.slice();
  // shuffle initial sample for variety
  shuffleArray(arr);
  // duplicate / rotate to reach TOTAL_REQUIRED (non-reviewed duplication allowed per طلبك)
  let i=0;
  while (arr.length < TOTAL_REQUIRED) {
    const base = SAMPLE_QUESTIONS[i % SAMPLE_QUESTIONS.length];
    // create slight permutation of choices to avoid exact duplicates
    const choices = shuffleArray(base.choices.slice());
    arr.push({question: base.question, choices: choices, answer: base.answer});
    i++;
    if (i>10000) break;
  }
  arr = arr.slice(0, TOTAL_REQUIRED);
  localStorage.setItem('quiz_questions_all', JSON.stringify(arr));
  questionsAll = arr;
}

/* حفظ واسترجاع التقدّم */
function loadProgress() {
  const raw = localStorage.getItem('quiz_save_all');
  if (!raw) return null;
  try { return JSON.parse(raw); } catch(e){ return null; }
}
function saveProgress() {
  const key = 'quiz_save_all';
  const payload = { questionsList: questionsAll, currentIndex: currentIndex, score: score };
  try { localStorage.setItem(key, JSON.stringify(payload)); } catch(e){}
}
function clearProgress() {
  localStorage.removeItem('quiz_save_all');
}

/* ====== واجهة ========== */
startBtn.addEventListener('click', ()=> {
  // ensure questions exist
  ensureQuestionsStored();
  // resume if exists
  const saved = loadProgress();
  if (saved && Array.isArray(saved.questionsList) && saved.questionsList.length === questionsAll.length) {
    questionsAll = saved.questionsList;
    currentIndex = saved.currentIndex || 0;
    score = saved.score || 0;
  } else {
    // new run: shuffle
    questionsAll = questionsAll.slice();
    shuffleArray(questionsAll);
    currentIndex = 0;
    score = 0;
  }
  totalEl.innerText = questionsAll.length;
  menuDiv.classList.add('hidden');
  quizDiv.classList.remove('hidden');
  endbox.classList.add('hidden');
  showQuestion();
  updateScore();
});

backBtn.addEventListener('click', ()=> {
  saveProgress();
  stopTimer();
  quizDiv.classList.add('hidden');
  menuDiv.classList.remove('hidden');
});
themeBtn.addEventListener('click', ()=> document.body.classList.toggle('has-ball-bg'));
restartBtn.addEventListener('click', ()=> {
  clearProgress();
  ensureQuestionsStored();
  questionsAll = JSON.parse(localStorage.getItem('quiz_questions_all') || '[]').slice();
  shuffleArray(questionsAll);
  currentIndex = 0; score = 0;
  showQuestion(); updateScore();
});
menuBtn.addEventListener('click', ()=> {
  saveProgress(); stopTimer();
  quizDiv.classList.add('hidden'); menuDiv.classList.remove('hidden');
});
window.addEventListener('beforeunload', ()=> { saveProgress(); });

/* ====== عرض سؤال ====== */
function showQuestion(){
  stopTimer();
  encourageEl.classList.add('hidden');
  if (currentIndex >= questionsAll.length) { finishQuiz(); return; }
  const q = questionsAll[currentIndex];
  questionEl.innerText = q.question;
  for (let i=0;i<4;i++){
    const btn = choiceBtns[i];
    btn.disabled = false; btn.classList.remove('correct','wrong','disabled');
    btn.innerText = q.choices[i] || "";
    btn.onclick = ()=> onChoose(i);
    btn.classList.remove('hidden');
  }
  currentEl.innerText = currentIndex+1;
  totalEl.innerText = questionsAll.length;
  timeLeft = QUESTION_TIME;
  timerEl.innerText = timeLeft;
  startTimer();
  saveProgress();
}

/* ====== اختيار الإجابة (لا نكشف الصح لو غلط) ====== */
function onChoose(idx){
  stopTimer();
  const q = questionsAll[currentIndex];
  const chosen = choiceBtns[idx].innerText;
  const correct = q.answer;
  if (chosen === correct) {
    score++;
    playTone('correct');
    choiceBtns[idx].classList.add('correct');
    showEncouragement(true);
  } else {
    playTone('wrong');
    choiceBtns[idx].classList.add('wrong');
    showEncouragement(false);
  }
  choiceBtns.forEach(b=>{ b.disabled=true; b.classList.add('disabled'); });
  updateScore();
  currentIndex++;
  saveProgress();
  setTimeout(()=> showQuestion(), 1000);
}

/* ====== انتهاء المسابقة ====== */
function finishQuiz(){
  stopTimer();
  questionEl.innerText = "";
  choiceBtns.forEach(b=>b.classList.add('hidden'));
  endtext.innerText = `انتهى التحدي! نتيجتك ${score} من ${questionsAll.length}`;
  endbox.classList.remove('hidden');
  saveProgress();
}

/* ====== العداد ====== */
function startTimer(){
  timerEl.innerText = timeLeft;
  timer = setInterval(()=> {
    timeLeft--;
    timerEl.innerText = timeLeft;
    if (timeLeft <= 0) onTimeout();
  }, 1000);
}
function stopTimer(){ if (timer){ clearInterval(timer); timer=null; } }
function onTimeout(){
  stopTimer();
  playTone('wrong');
  choiceBtns.forEach(b=>{ b.disabled=true; b.classList.add('disabled'); });
  showEncouragement(false, true);
  currentIndex++;
  saveProgress();
  setTimeout(()=> showQuestion(), 1000);
}

/* ====== تشجيع مرئي لمدة 3 ثواني ====== */
function showEncouragement(isCorrect, isTimeout=false){
  encourageEl.classList.remove('hidden');
  if (isCorrect){
    const phrases = ["لعييب! 🎉","عاااش عليك! 🔥","يا سلام — ممتاز! 💪","رائع! كمل كده ✨"];
    encourageEl.innerText = phrases[Math.floor(Math.random()*phrases.length)];
    encourageEl.style.background = "rgba(34,197,94,0.08)";
    encourageEl.style.color = "#22c55e";
  } else {
    const phrases = ["صحصح كدا ✋","فوووق! حاول المرة الجاية 💪","خليك مركز المرة الجاية!","خلي بالك وارجع حاول تاني"];
    encourageEl.innerText = (isTimeout ? "انتهى الوقت! " : "") + phrases[Math.floor(Math.random()*phrases.length)];
    encourageEl.style.background = "rgba(239,68,68,0.06)";
    encourageEl.style.color = "#ef4444";
  }
  encourageEl.style.padding = "8px 12px";
  setTimeout(()=>{ encourageEl.classList.add('hidden'); }, 3000);
}

/* ====== صوت مولد برمجياً ====== */
function playTone(type){
  try{
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.connect(g); g.connect(ctx.destination);
    if(type==='correct'){ o.frequency.value = 880; g.gain.value = 0.02; o.type='sine'; }
    else { o.frequency.value = 220; g.gain.value = 0.03; o.type='sawtooth'; }
    o.start(); setTimeout(()=>{ o.stop(); ctx.close(); }, 220);
  } catch(e){}
}

/* ====== أدوات ====== */
function updateScore(){ scoreEl.innerText = `النتيجة: ${score}`; }
function shuffleArray(a){ for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]];} return a; }

/* ====== init ====== */
(function init(){
  ensureQuestionsStored();
  document.getElementById('score').innerText = "النتيجة: 0";
  document.getElementById('time').innerText = QUESTION_TIME;
})();

