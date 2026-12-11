// Approved public contact details. Empty values are hidden by the renderer.
export const business = {
  phone: '+8801322088080', phoneDisplay: '01322-088080', whatsapp: '8801322088080',
  email: 'piecornitsolutions@gmail.com', responseTime: ['', ''],
  facebook: 'https://www.facebook.com/piecornit.bd'
};
// Detailed quantities/contract terms stay hidden until explicitly approved.
export const packageTerms = {
  web: {name:'Business Launch',approved:false,scope:[['ওয়েবসাইট বা ল্যান্ডিং পেজের পেজসংখ্যা','Website or landing page count'],['ব্র্যান্ড সেটআপ ও প্রয়োজনীয় কনটেন্ট','Brand setup and required content'],['মাসিক আপডেট ও সাপোর্টের পরিমাণ','Monthly updates and support allowance'],['ডোমেইন, হোস্টিং ও হস্তান্তরের শর্ত','Domain, hosting and handover terms']]},
  marketing: {name:'Business Growth',approved:false,scope:[['ক্যাম্পেইন ও প্ল্যাটফর্মের সংখ্যা','Campaign and platform count'],['কনটেন্ট ও ক্রিয়েটিভের পরিমাণ','Content and creative allowance'],['ট্র্যাকিং ও রিপোর্টের সময়সূচি','Tracking and reporting schedule'],['বিজ্ঞাপনের বাজেট ও অন্যান্য খরচ','Media budget and other costs']]},
  automation: {name:'AI & Workflow Automation',approved:false,scope:[['Workflow ও integration-এর সংখ্যা','Workflow and integration count'],['Chatbot ও ব্যবহারসীমা','Chatbot scope and usage limits'],['মাসিক মনিটরিং ও পরিবর্তনের পরিমাণ','Monthly monitoring and changes'],['API, সফটওয়্যার ও অ্যাক্সেসের শর্ত','API, software and access terms']]}
};
// Add owner-approved case studies here. Never publish identities without approval.
export const approvedProjects = [];
export const demoProjects = [
 {slug:'everyday-store',name:'Everyday Store',category:['অনলাইন রিটেইল','Online retail'],challenge:['ছোট দোকানের পণ্য সহজে খুঁজে পাওয়া এবং অর্ডারের আগে তথ্য বোঝা।','Help shoppers discover products and understand the details before ordering.'],scope:[['মোবাইল স্টোরফ্রন্ট ও পণ্যের ক্যাটালগ','Mobile storefront and product catalog'],['পণ্যের তথ্য ও ইনকোয়ারির পথ','Product details and an inquiry journey'],['মোবাইল মেনু ও স্পষ্ট যোগাযোগের বাটন','Mobile navigation and clear contact actions']],preview:'store'},
 {slug:'local-services',name:'Local Services',category:['সার্ভিস ব্যবসা','Service business'],challenge:['সার্ভিসের পরিধি পরিষ্কার করে প্রাসঙ্গিক ইনকোয়ারি পাওয়া।','Explain service scope clearly and make relevant inquiries easy.'],scope:[['সার্ভিসভিত্তিক পেজ ও তথ্যের বিন্যাস','Service pages and content hierarchy'],['কনসালটেশন ফর্মের নকশা','Consultation form design'],['কাজের পদ্ধতি ও সাধারণ প্রশ্ন','Process and common questions']],preview:'services'},
 {slug:'connected-sales',name:'Connected Sales',category:['সেলস অপারেশন','Sales operations'],challenge:['ম্যানুয়াল লিড এন্ট্রি ও পরের ফলোআপ গোছানো।','Organize manual lead entry and the next follow-up.'],scope:[['লিডের অবস্থা অনুযায়ী workflow-এর নকশা','Status-based lead workflow design'],['দায়িত্বপ্রাপ্ত ব্যক্তিকে নোটিফিকেশন','Notifications for the assigned owner'],['মানুষের রিভিউ ও হস্তান্তরের ধাপ','Human review and handover steps']],preview:'workflow'}
];
