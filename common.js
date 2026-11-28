export const words = {
ar: {eyebrow:'IEEE · الفرع الطلابي',headline:'انضم إلى',accent:'مجتمع IEEE',intro:'شاركنا أفكارك ومهاراتك، وتعرّف على طلاب يحبون التقنية والعمل معًا. قدّم للانضمام إلى فرعنا في Innovation University.',details:'بياناتك',detailsHint:'عرّفنا بنفسك وأضف بيانات التواصل.',experience:'عن مشاركتك',experienceHint:'نود أن نعرف ما الذي يهمك وما الذي تحب أن تضيفه للمجتمع.',review:'مراجعة الطلب',reviewHint:'راجع إجاباتك قبل إرسال الطلب.',name:'الاسم الكامل',phone:'رقم الهاتف',student:'الرقم الجامعي',faculty:'الكلية',motivation:'ماذا تحب أن تفعل داخل مجتمع IEEE؟',contribution:'كيف يمكنك أن تساهم في أنشطة الفرع؟',attended:'هل شاركت في فعالية من قبل؟',yes:'نعم',no:'لا',eventDetails:'اسم الفعالية أو دورك فيها (اختياري)',privacy:'يستخدم فريق الفرع بياناتك لمراجعة الطلب والتواصل معك بشأنه.',next:'التالي',back:'السابق',submit:'أرسل الطلب',sending:'جارٍ الإرسال…',success:'وصلنا طلبك!',successHint:'شكرًا لاهتمامك بالانضمام إلى الفرع الطلابي. سيتواصل الفريق معك بخصوص طلبك.',invalid:'راجع البيانات المدخلة. تأكد من كتابة رقم هاتف صالح والإجابة عن كل الأسئلة المطلوبة.',failed:'تعذّر حفظ الطلب. حاول مرة أخرى.',duplicate:'يوجد طلب سابق بهذا الرقم الجامعي.',unavailable:'التقديم غير متاح الآن.',admin:'لوحة الإدارة',home:'العودة إلى التقديم',login:'تسجيل الدخول',email:'البريد الإلكتروني',password:'كلمة المرور',logout:'تسجيل الخروج',adminHint:'سجّل الدخول بحساب مخوّل لمراجعة الطلبات.',denied:'تعذّر الدخول إلى لوحة الإدارة. راجع بيانات الحساب والصلاحيات.',empty:'لا توجد طلبات في هذه الصفحة.',refresh:'تحديث',loadFailed:'تعذّر تحميل الطلبات. جرّب التحديث.',page:'الصفحة',exportCsv:'تصدير Excel',exporting:'جارٍ التصدير…',exportSuccess:'تم تصدير ملف Excel بنجاح.',exportFailed:'تعذّر تصدير البيانات. حاول مرة أخرى.',remove:'حذف',deleting:'جارٍ الحذف…',confirmDelete:'هل تريد حذف هذا الطلب نهائيًا؟',deleteSuccess:'تم حذف الطلب بنجاح.',deleteFailed:'تعذّر حذف الطلب. تأكد من صلاحية الحذف في Supabase.'},
en: {eyebrow:'IEEE · STUDENT BRANCH',headline:'Join our',accent:'IEEE community',intro:'Share your ideas, put your skills to work, and meet students who love building with technology. Apply to join our branch at Innovation University.',details:'Your details',detailsHint:'Tell us who you are and how to reach you.',experience:'Your interests',experienceHint:'Tell us what interests you and what you would bring to the community.',review:'Review application',reviewHint:'Check your answers before submitting.',name:'Full name',phone:'Phone number',student:'Student ID',faculty:'Faculty',motivation:'What would you like to do in the IEEE community?',contribution:'How could you contribute to the branch’s activities?',attended:'Have you taken part in an event before?',yes:'Yes',no:'No',eventDetails:'Event name or your role (optional)',privacy:'The branch team uses your details to review your application and contact you about it.',next:'Next',back:'Back',submit:'Submit application',sending:'Submitting…',success:'Application received!',successHint:'Thanks for your interest in joining the student branch. The team will contact you about your application.',invalid:'Check your answers and make sure you entered a valid phone number and completed all required fields.',failed:'We couldn’t save your application. Please try again.',duplicate:'An application with this student ID already exists.',unavailable:'Applications are currently unavailable.',admin:'Admin dashboard',home:'Back to application',login:'Sign in',email:'Email address',password:'Password',logout:'Sign out',adminHint:'Sign in with an authorized account to review applications.',denied:'Couldn’t access the dashboard. Check your credentials and permissions.',empty:'No applications on this page.',refresh:'Refresh',loadFailed:'Couldn’t load applications. Try refreshing.',page:'Page',exportCsv:'Export Excel',exporting:'Exporting…',exportSuccess:'Excel file exported successfully.',exportFailed:'Couldn’t export applications. Please try again.',remove:'Delete',deleting:'Deleting…',confirmDelete:'Are you sure you want to permanently delete this application?',deleteSuccess:'Application deleted successfully.',deleteFailed:'Couldn’t delete application. Check delete permissions in Supabase.'}
};
export let lang = localStorage.getItem('ieeeLanguage') === 'en' ? 'en' : 'ar';
export const $ = (id) => document.getElementById(id);
export const t = (key) => words[lang][key];
export const keys = {full_name:'name',phone:'phone',student_id:'student',faculty:'faculty',motivation:'motivation',contribution:'contribution',event:'attended',event_details:'eventDetails'};
export function localize(update){
  const paint = () => {
    document.documentElement.lang=lang;
    document.documentElement.dir=lang==='ar'?'rtl':'ltr';
    document.querySelectorAll('[data-t]').forEach(el=>el.textContent=t(el.dataset.t));
    $('language').textContent=lang==='ar'?'◎  English':'◎  العربية';
    update();
  };
  $('language').onclick=()=>{lang=lang==='ar'?'en':'ar';localStorage.setItem('ieeeLanguage',lang);paint();};
  paint();
}
export function describe(dl, data) {
  dl.replaceChildren();
  for(const [key,label] of Object.entries(keys)){
    if(!data[key]) continue;
    const dt=document.createElement('dt'),dd=document.createElement('dd');
    dt.textContent=t(label); dd.dir='auto'; dd.textContent=key==='event' ? t(data[key]) : data[key];
    dl.append(dt,dd);
  }
}
export function digits(s){return s.replace(/[٠-٩۰-۹]/g,c=>String(c.charCodeAt(0)-(c<='٩'?1632:1776)));}
export function animateSky(){
  const stars=$('stars');
  for(let i=0;i<87;i++){
    const star=document.createElement('i');star.className='star';
    const size=i%13===0?3:i%3===0?2:1;
    Object.assign(star.style,{left:(i*47.13%100)+'%',top:(i*31.37%100)+'%',width:size+'px',height:size+'px',animationDelay:-(i%11)*.57+'s'});
    stars.append(star);
  }
}

