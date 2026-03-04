import React, { useState, useEffect, useCallback } from 'react';
import { Camera, Bell, Calendar, Home, Video, Settings, ShoppingBag, Gift, Upload, Award, Globe, Moon, Volume2, Smartphone, Lock, HelpCircle, Info, Mail, Share2, Star, Heart, MessageCircle, Clock, Check, X, LogOut, ChevronRight, Plus, Trash2, User, RotateCcw, BarChart2, Search, RefreshCw, FileText, ExternalLink } from 'lucide-react';
import api from './api';

export default function AllimiApp() {
  const [currentScreen, setCurrentScreen] = useState('login');
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [userName, setUserName] = useState('');
  const [surveyCompleted, setSurveyCompleted] = useState(false);
  const [showPhotoModal, setShowPhotoModal] = useState(false);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [showDentalWarning, setShowDentalWarning] = useState(false);
  const [showDisclaimer, setShowDisclaimer] = useState(false);
  const [rewardPoints, setRewardPoints] = useState(0);
  const [pointsHistory, setPointsHistory] = useState([]);
  const [language, setLanguage] = useState('ko');
  const [showSurveyResetConfirm, setShowSurveyResetConfirm] = useState(false);
  const [rewardsTab, setRewardsTab] = useState('points');
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [showEmailModal, setShowEmailModal] = useState(false);
  const [showAppInfoModal, setShowAppInfoModal] = useState(false);
  const [showPurchaseModal, setShowPurchaseModal] = useState(null);
  const [showShareModal, setShowShareModal] = useState(null);
  const [showVideoModal, setShowVideoModal] = useState(null);
  const [showAppointmentDetail, setShowAppointmentDetail] = useState(null);

  // ===== API INTEGRATION: Load user session on mount =====
  useEffect(() => {
    api.me().then(async (data) => {
      setIsLoggedIn(true);
      setUserName(data.user.name);
      setProfile(prev => ({ ...prev, ...data.user }));
      // Load survey status
      const surveyRes = await api.getSurvey();
      if (surveyRes.completed) {
        setSurveyCompleted(true);
        setSurveyData(prev => ({ ...prev, ...surveyRes.survey }));
      }
      // Load alarms
      const alarmsRes = await api.getAlarms();
      setAlarms(alarmsRes.alarms.map(a => ({
        ...a, isRecommended: a.is_recommended, subItems: a.sub_items || []
      })));
      // Load rewards
      const rewardsRes = await api.getRewards();
      setRewardPoints(rewardsRes.total_points);
      setPointsHistory(rewardsRes.history);
      // Load settings
      const settingsRes = await api.getSettings();
      setSettings(prev => ({ ...prev, ...settingsRes.settings }));
      if (settingsRes.settings.language) setLanguage(settingsRes.settings.language);
      // Load appointments
      const apptRes = await api.getAppointments();
      setAppointments(apptRes.appointments.map(a => ({
        id: a.id, date: a.date, time: a.time, clinic: a.clinic_name,
        clinicAddress: a.clinic_address, type: '', teeth: a.selected_teeth,
        symptoms: a.tooth_symptoms, status: a.status
      })));
      // Load user posts
      const postsRes = await api.getPosts();
      if (postsRes.posts.length > 0) setUserPosts(postsRes.posts);
      setCurrentScreen(surveyRes.completed ? 'home' : 'survey');
    }).catch(() => {
      // Not logged in
    }).finally(() => setIsLoading(false));
  }, []);

  // ===== API INTEGRATION: Refresh dashboard stats when viewing home =====
  const refreshDashboard = useCallback(async () => {
    if (!isLoggedIn) return;
    try {
      const dash = await api.getDashboard(language);
      setBrushingLog({}); // Clear local log, use server data
      setBestStreak(dash.bestStreak);
      setAchievements(dash.achievements);
      setRewardPoints(dash.totalPoints);
    } catch (e) { /* ignore */ }
  }, [isLoggedIn, language]);

  useEffect(() => {
    if (currentScreen === 'home' && isLoggedIn) refreshDashboard();
  }, [currentScreen, isLoggedIn, refreshDashboard]);

  // Fetch dental tip on load and refresh every 30 minutes
  useEffect(() => {
    const fetchTip = () => {
      api.getCurrentTip(language).then(res => {
        if (res.tip) setCurrentTip(res.tip);
      }).catch(() => {});
    };
    fetchTip();
    const interval = setInterval(fetchTip, 30 * 60 * 1000);
    return () => clearInterval(interval);
  }, [language]);

  // Translations
  const translations = {
    ko: {
      appTitle: '치카치카',
      appSubtitle: '스마트 구강 건강 관리',
      appDescription: 'AI 기반 양치 습관 관리',
      loginKakao: '카카오로 시작하기',
      loginGoogle: 'Google로 시작하기',
      loginGuest: '게스트로 시작',
      survey: '설문',
      home: '홈',
      alarms: '알림',
      appointments: '예약',
      shop: '쇼핑',
      rewards: '리워드',
      social: '학습',
      settings: '설정',
      logout: '로그아웃',
      accountSettings: '계정 설정',
      editProfile: '프로필 편집',
      changePassword: '비밀번호 변경',
      emailSettings: '이메일 설정',
      notificationSettings: '알림 설정',
      pushNotifications: '푸시 알림',
      sound: '알림음',
      vibration: '진동',
      appSettings: '앱 설정',
      theme: '테마',
      darkMode: '다크 모드',
      lightMode: '라이트 모드',
      photoQuality: '사진 품질',
      highQuality: '고화질',
      normalQuality: '일반',
      autoBackup: '자동 백업',
      supportInfo: '지원 및 정보',
      helpCenter: '도움말 센터',
      customerService: '고객센터 문의',
      appInfo: '앱 정보',
      appVersion: '버전 1.0.0',
      dentalHealthSettings: '치아 건강 설정',
      redoSurvey: '설문 다시하기',
      redoSurveyConfirm: '설문을 다시 진행하시겠습니까? 이전 데이터가 모두 삭제됩니다.',
      confirm: '확인',
      cancel: '취소',
      language: '언어',
      surveyCompleteTitle: '설문 완료',
      surveyCompleteMsg: '설문이 완료되었습니다!',
      lastCheckup: '마지막 검진',
      brushingFrequency: '양치 빈도',
      flossing: '치실 사용',
      sensitivity: '치아 민감성',
      bleeding: '잇몸 출혈',
      painLevel: '통증 수준',
      painLocation: '통증 위치',
      brushingDuration: '양치 시간',
      brushingTechnique: '양치 방법',
      mouthwashUse: '구강청결제 사용',
      sugarIntake: '당분 섭취',
      smoking: '흡연',
      dentalHistory: '치과 병력',
      underOneMin: '1분 미만',
      oneToTwoMin: '1-2분',
      twoToThreeMin: '2-3분',
      overThreeMin: '3분 이상',
      circularTechnique: '원형 칫솔질',
      backAndForthTechnique: '좌우 칫솔질',
      upAndDownTechnique: '상하 칫솔질',
      notSure: '모름',
      rarely: '거의 안 함',
      oneTwoDailyTimes: '하루 1-2회',
      threeOrMoreDaily: '하루 3회 이상',
      yes: '예',
      no: '아니요',
      previously: '이전에 함',
      cavities: '충치',
      rootCanal: '신경 치료',
      braces: '교정',
      implants: '임플란트',
      crowns: '크라운',
      gumDisease: '잇몸 질환',
      wisdomTeethRemoval: '사랑니 발거',
      dentalHistoryNone: '없음',
      never: '안 함',
      occasionally: '가끔',
      regularly: '정기적으로',
      yes: '예',
      no: '아니요',
      never: '전혀 없음',
      mild: '가벼움',
      moderate: '중간',
      severe: '심각함',
      withinMonth: '한 달 이내',
      within6months: '6개월 이내',
      within1year: '1년 이내',
      over1year: '1년 이상',
      morningBrushing: '아침 양치',
      eveningBrushing: '저녁 양치',
      lunchBrushing: '점심 양치',
      sensitivityToothpasteReminder: '민감성 치약 사용 알림',
      flossingReminder: '치실 사용 알림',
      mouthwashReminder: '구강청결제 사용',
      morningOralCare: '기본 아침 구강 관리',
      eveningOralCareImportant: '취침 전 구강 관리 (가장 중요)',
      gumHealthFlossing: '잇몸 건강을 위해 치실 사용 권장',
      threeDailyBrushing: '하루 3회 양치 권장',
      sensitiveTeethReminder: '시린 증상이 있어 민감성 전용 치약 사용 권장',
      painReliefMouthwash: '통증 완화를 위한 구강청결제 권장',
      longCheckupInterval: '오랜만의 검진, 추가 구강 관리 권장',
      addAlarm: '알람 추가',
      deleteAlarmWarning: '권장 알람을 삭제하시겠습니까?',
      deleteConfirm: '삭제',
      verifyBrushing: '양치 인증하기',
      takeBrushPhotoPrompt: '젖은 칫솔 사진을 찍어주세요',
      aiWillVerify: 'AI가 칫솔 상태를 자동으로 확인합니다',
      analyzing: '분석 중...',
      verificationSuccess: '인증 성공!',
      verificationFailed: '인증 실패',
      tryAgain: '다시 시도',
      gumHealthWarning: '잇몸이 붓거나 피가 나요',
      dentalWarningTitle: '⚠️ 치아 건강 경고',
      dentalWarningMsg: '조사 결과 심각한 치아 건강 문제의 가능성이 있습니다. 가까운 시일 내에 치과를 방문하시기 바랍니다.',
      disclaimerTitle: '💡 이용 약관',
      disclaimerMsg: '본 앱의 AI 진단은 참고용이며, 실제 진료를 대체할 수 없습니다. 전문 치과의사의 진찰을 권장합니다.',
      ok: '확인',
      profile: '프로필',
      name: '이름',
      email: '이메일',
      phone: '전화번호',
      birthDate: '생년월일',
      gender: '성별',
      male: '남성',
      female: '여성',
      other: '기타',
      saveProfile: '프로필 저장',
      nearbyDentists: '근처 치과',
      nationalDentists: '전국 치과',
      bookAppointment: '예약하기',
      selectSymptoms: '증상 선택',
      selectTeeth: '치아 위치 선택',
      selectDate: '날짜 선택',
      selectTime: '시간 선택',
      confirmBooking: '예약 확인',
      appointmentBooked: '예약 완료',
      rewardPoints: '리워드 포인트',
      pointHistory: '포인트 이력',
      redeemPoints: '포인트 사용',
      language: '언어',
      korean: '한국어',
      english: 'English',
      chinese: '중국어',
      dashboard: '대시보드',
      stats: '통계',
      weeklyBrushing: '주간 양치',
      currentStreak: '연속 일',
      completionRate: '완료율',
      totalVerifications: '주간 인증',
      pointsEarned: '획득 포인트',
      avgBrushingTime: '평균 칫솔질 시간',
      bestStreak: '최고 기록',
      achievements: '달성 배지',
      nextAlarm: '다음 알람',
      simulate: '시뮬레이션',
      verifyNow: '지금 확인',
      dismiss: '닫기',
      consecutiveDays: '연속 일',
      minutes: '분',
      seconds: '초',
      sevenDayStreak: '7일 연속 🏆',
      firstVerification: '첫 인증 ⭐',
      surveyComplete: '문제 완료 📋',
      thirtyDayGoal: '30일 목표 🎯',
      locked: '잠금',
      points: '포인트',
      shop: '상점',
      social: '사회',
      stats: '통계',
      history: '이력',
      pointsTab: '포인트',
      shopTab: '상점',
      buyNow: '구입',
      usePoints: '포인트 사용',
      watch: '시청',
      pointsDeducted: '포인트 소용',
      orderPlaced: '주문 완료!',
      sharePost: '공유',
      copyLink: '링크 복사',
      shareToSocial: '소셜 공유',
      helpCenter: '도움말 센터',
      customerService: '고객 지원',
      appInfo: '앱 정보',
      appName: '치카치카',
      version: '버전',
      developer: '개발자',
      about: '소개',
      faq: '자주 묻는 질문',
      howPhotoverificationWorks: '사진 인증은 어떻게 작동하나요?',
      howAlarmsAreGenerated: '알림은 어떻게 생성되나요?',
      howToEarnPoints: '포인트를 어떻게 얻나요?',
      canIChangeAlarmTimes: '알림 시간을 변경할 수 있나요?',
      howDoesAIWork: 'AI 분석은 어떻게 작동하나요?',
      answer: '답변',
      photoVerificationAnswer: '앱이 젖은 칫솔의 사진을 촬영하고 AI가 실시간으로 칫솔질 완료를 확인합니다.',
      alarmsAnswer: '귀하의 설문 응답과 치아 건강에 따라 맞춤형 알림이 자동으로 생성됩니다.',
      pointsAnswer: '양치 인증, 포스팅, 스트릭 달성 등 다양한 활동을 통해 포인트를 얻을 수 있습니다.',
      alarmTimesAnswer: '예, 설정에서 각 알림의 시간을 원하는 대로 변경할 수 있습니다.',
      aiAnalysisAnswer: 'AI는 칫솔의 습기 정도와 칫솔질 움직임을 분석하여 완료 여부를 판단합니다.',
      currentPassword: '현재 비밀번호',
      newPassword: '새 비밀번호',
      confirmPassword: '비밀번호 확인',
      changePasswordSuccess: '비밀번호가 변경되었습니다!',
      updateEmail: '이메일 업데이트',
      emailUpdateSuccess: '이메일이 업데이트되었습니다!',
      newEmail: '새 이메일',
      message: '메시지',
      send: '보내기',
      messageSent: '메시지가 전송되었습니다!',
      brushingVerified: '양치 인증',
      surveyCompletedPoints: '설문 완료',
      flossing: '치실 사용',
      mouthwash: '구강청결제 사용',
      postShared: '포스트 공유',
      symptoms: ['통증이 있어요', '시린 증상', '잇몸이 붓거나 피가 나요', '치아가 흔들려요', '충치가 있는 것 같아요', '치아가 깨졌어요', '치석 제거 필요', '정기 검진'],
    },
    en: {
      appTitle: 'Chika Chika',
      appSubtitle: 'Smart Dental Health',
      appDescription: 'AI-Powered Brushing Habit Management',
      loginKakao: 'Start with Kakao',
      loginGoogle: 'Continue with Google',
      loginGuest: 'Start as Guest',
      survey: 'Survey',
      home: 'Home',
      alarms: 'Alarms',
      appointments: 'Appointments',
      shop: 'Shop',
      rewards: 'Rewards',
      social: 'Learning',
      settings: 'Settings',
      logout: 'Log Out',
      accountSettings: 'Account Settings',
      editProfile: 'Edit Profile',
      changePassword: 'Change Password',
      emailSettings: 'Email Settings',
      notificationSettings: 'Notification Settings',
      pushNotifications: 'Push Notifications',
      sound: 'Sound',
      vibration: 'Vibration',
      appSettings: 'App Settings',
      theme: 'Theme',
      darkMode: 'Dark Mode',
      lightMode: 'Light Mode',
      photoQuality: 'Photo Quality',
      highQuality: 'High Quality',
      normalQuality: 'Normal',
      autoBackup: 'Auto Backup',
      supportInfo: 'Support & Info',
      helpCenter: 'Help Center',
      customerService: 'Customer Service',
      appInfo: 'App Information',
      appVersion: 'Version 1.0.0',
      dentalHealthSettings: 'Dental Health Settings',
      redoSurvey: 'Redo Survey',
      redoSurveyConfirm: 'Are you sure you want to redo the survey? All previous data will be deleted.',
      confirm: 'Confirm',
      cancel: 'Cancel',
      language: 'Language',
      surveyCompleteTitle: 'Survey Complete',
      surveyCompleteMsg: 'Survey completed!',
      lastCheckup: 'Last Checkup',
      brushingFrequency: 'Brushing Frequency',
      flossing: 'Flossing',
      sensitivity: 'Tooth Sensitivity',
      bleeding: 'Gum Bleeding',
      painLevel: 'Pain Level',
      painLocation: 'Pain Location',
      brushingDuration: 'Brushing Duration',
      brushingTechnique: 'Brushing Technique',
      mouthwashUse: 'Mouthwash Usage',
      sugarIntake: 'Sugar Intake',
      smoking: 'Smoking',
      dentalHistory: 'Dental History',
      underOneMin: 'Under 1 minute',
      oneToTwoMin: '1-2 minutes',
      twoToThreeMin: '2-3 minutes',
      overThreeMin: 'Over 3 minutes',
      circularTechnique: 'Circular brushing',
      backAndForthTechnique: 'Back-and-forth brushing',
      upAndDownTechnique: 'Up-and-down brushing',
      notSure: 'Not sure',
      rarely: 'Rarely',
      oneTwoDailyTimes: '1-2 times daily',
      threeOrMoreDaily: '3+ times daily',
      yes: 'Yes',
      no: 'No',
      previously: 'Previously',
      cavities: 'Cavities',
      rootCanal: 'Root canal',
      braces: 'Braces',
      implants: 'Implants',
      crowns: 'Crowns',
      gumDisease: 'Gum disease',
      wisdomTeethRemoval: 'Wisdom teeth removal',
      dentalHistoryNone: 'None',
      never: 'Never',
      occasionally: 'Occasionally',
      regularly: 'Regularly',
      mild: 'Mild',
      moderate: 'Moderate',
      severe: 'Severe',
      withinMonth: 'Within a month',
      within6months: 'Within 6 months',
      within1year: 'Within 1 year',
      over1year: 'Over 1 year',
      morningBrushing: 'Morning Brushing',
      eveningBrushing: 'Evening Brushing',
      lunchBrushing: 'Lunch Brushing',
      sensitivityToothpasteReminder: 'Sensitivity Toothpaste Reminder',
      flossingReminder: 'Flossing Reminder',
      mouthwashReminder: 'Mouthwash Usage',
      morningOralCare: 'Basic morning oral care',
      eveningOralCareImportant: 'Pre-sleep oral care (most important)',
      gumHealthFlossing: 'Flossing recommended for gum health',
      threeDailyBrushing: 'Three times daily brushing recommended',
      sensitiveTeethReminder: 'Sensitive toothpaste recommended for sensitive teeth',
      painReliefMouthwash: 'Mouthwash recommended for pain relief',
      longCheckupInterval: 'Additional oral care recommended after long check-up interval',
      addAlarm: 'Add Alarm',
      deleteAlarmWarning: 'Delete recommended alarm?',
      deleteConfirm: 'Delete',
      verifyBrushing: 'Verify Brushing',
      takeBrushPhotoPrompt: 'Please take a photo of a wet toothbrush',
      aiWillVerify: 'AI will automatically verify the toothbrush condition',
      analyzing: 'Analyzing...',
      verificationSuccess: 'Verification Successful!',
      verificationFailed: 'Verification Failed',
      tryAgain: 'Try Again',
      gumHealthWarning: 'Gum swelling or bleeding',
      dentalWarningTitle: '⚠️ Dental Health Warning',
      dentalWarningMsg: 'The survey results suggest possible serious dental health issues. Please visit a dentist soon.',
      disclaimerTitle: '💡 Terms of Use',
      disclaimerMsg: 'This app\'s AI diagnosis is for reference only and cannot replace professional dental treatment. Consultation with a dentist is recommended.',
      ok: 'OK',
      profile: 'Profile',
      name: 'Name',
      email: 'Email',
      phone: 'Phone Number',
      birthDate: 'Date of Birth',
      gender: 'Gender',
      male: 'Male',
      female: 'Female',
      other: 'Other',
      saveProfile: 'Save Profile',
      nearbyDentists: 'Nearby Dentists',
      nationalDentists: 'National Dentists',
      bookAppointment: 'Book Appointment',
      selectSymptoms: 'Select Symptoms',
      selectTeeth: 'Select Teeth Location',
      selectDate: 'Select Date',
      selectTime: 'Select Time',
      confirmBooking: 'Confirm Booking',
      appointmentBooked: 'Appointment Booked',
      rewardPoints: 'Reward Points',
      pointHistory: 'Point History',
      redeemPoints: 'Redeem Points',
      dashboard: 'Dashboard',
      stats: 'Statistics',
      weeklyBrushing: 'Weekly Brushing',
      currentStreak: 'Current Streak',
      completionRate: 'Completion Rate',
      totalVerifications: 'Weekly Verifications',
      pointsEarned: 'Points Earned',
      avgBrushingTime: 'Avg Brushing Time',
      bestStreak: 'Best Streak',
      achievements: 'Achievement Badges',
      nextAlarm: 'Next alarm',
      simulate: 'Simulate',
      verifyNow: 'Verify Now',
      dismiss: 'Dismiss',
      consecutiveDays: 'consecutive days',
      minutes: 'min',
      seconds: 'sec',
      sevenDayStreak: '7-Day Streak 🏆',
      firstVerification: 'First Verification ⭐',
      surveyComplete: 'Survey Complete 📋',
      thirtyDayGoal: '30-Day Goal 🎯',
      locked: 'Locked',
      points: 'Points',
      shop: 'Shop',
      social: 'Social',
      stats: 'Stats',
      history: 'History',
      pointsTab: 'Points',
      shopTab: 'Shop',
      buyNow: 'Buy Now',
      usePoints: 'Use Points',
      watch: 'Watch',
      pointsDeducted: 'Points Deducted',
      orderPlaced: 'Order Placed!',
      sharePost: 'Share Post',
      copyLink: 'Copy Link',
      shareToSocial: 'Share to Social',
      helpCenter: 'Help Center',
      customerService: 'Customer Service',
      appInfo: 'App Info',
      appName: 'Chika Chika',
      version: 'Version',
      developer: 'Developer',
      about: 'About',
      faq: 'FAQ',
      howPhotoverificationWorks: 'How does photo verification work?',
      howAlarmsAreGenerated: 'How are alarms generated?',
      howToEarnPoints: 'How do I earn points?',
      canIChangeAlarmTimes: 'Can I change alarm times?',
      howDoesAIWork: 'How does AI analysis work?',
      answer: 'Answer',
      photoVerificationAnswer: 'The app takes a photo of your wet toothbrush and AI verifies brushing completion in real-time.',
      alarmsAnswer: 'Alarms are automatically generated based on your survey responses and dental health profile.',
      pointsAnswer: 'Earn points through brushing verification, posting, streak achievements, and other activities.',
      alarmTimesAnswer: 'Yes, you can customize each alarm time in Settings.',
      aiAnalysisAnswer: 'AI analyzes toothbrush moisture and brushing movements to determine completion.',
      currentPassword: 'Current Password',
      newPassword: 'New Password',
      confirmPassword: 'Confirm Password',
      changePasswordSuccess: 'Password changed successfully!',
      updateEmail: 'Update Email',
      emailUpdateSuccess: 'Email updated successfully!',
      newEmail: 'New Email',
      message: 'Message',
      send: 'Send',
      messageSent: 'Message sent!',
      brushingVerified: 'Brushing Verified',
      surveyCompletedPoints: 'Survey Completed',
      flossing: 'Flossing',
      mouthwash: 'Mouthwash',
      postShared: 'Post Shared',
      symptoms: ['Pain', 'Sensitivity', 'Gum swelling or bleeding', 'Loose teeth', 'Possible cavity', 'Broken tooth', 'Tartar removal needed', 'Regular checkup'],
    },
    zh: {
      appTitle: 'Chika Chika',
      appSubtitle: '智能口腔健康',
      appDescription: 'AI驱动的刷牙习惯管理',
      loginKakao: '使用 Kakao 开始',
      loginGoogle: '使用Google登录',
      loginGuest: '以访客身份开始',
      survey: '问卷',
      home: '首页',
      alarms: '提醒',
      appointments: '预约',
      shop: '购物',
      rewards: '奖励',
      social: '学习',
      settings: '设置',
      logout: '退出登录',
      accountSettings: '账户设置',
      editProfile: '编辑资料',
      changePassword: '更改密码',
      emailSettings: '邮件设置',
      notificationSettings: '通知设置',
      pushNotifications: '推送通知',
      sound: '声音',
      vibration: '振动',
      appSettings: '应用设置',
      theme: '主题',
      darkMode: '深色模式',
      lightMode: '浅色模式',
      photoQuality: '照片质量',
      highQuality: '高质量',
      normalQuality: '普通',
      autoBackup: '自动备份',
      supportInfo: '支持与信息',
      helpCenter: '帮助中心',
      customerService: '客户服务',
      appInfo: '应用信息',
      appVersion: '版本 1.0.0',
      dentalHealthSettings: '牙齿健康设置',
      redoSurvey: '重新填写问卷',
      redoSurveyConfirm: '确定要重新填写问卷吗？所有之前的数据都将被删除。',
      confirm: '确认',
      cancel: '取消',
      language: '语言',
      surveyCompleteTitle: '问卷完成',
      surveyCompleteMsg: '问卷已完成！',
      lastCheckup: '上次检查',
      brushingFrequency: '刷牙频率',
      flossing: '牙线使用',
      sensitivity: '牙齿敏感',
      bleeding: '牙龈出血',
      painLevel: '疼痛程度',
      painLocation: '疼痛位置',
      brushingDuration: '刷牙时间',
      brushingTechnique: '刷牙方式',
      mouthwashUse: '漱口水使用',
      sugarIntake: '糖分摄入',
      smoking: '吸烟',
      dentalHistory: '牙科病史',
      underOneMin: '1分钟以下',
      oneToTwoMin: '1-2分钟',
      twoToThreeMin: '2-3分钟',
      overThreeMin: '3分钟以上',
      circularTechnique: '圆形刷牙',
      backAndForthTechnique: '前后刷牙',
      upAndDownTechnique: '上下刷牙',
      notSure: '不确定',
      rarely: '很少',
      oneTwoDailyTimes: '每天1-2次',
      threeOrMoreDaily: '每天3次以上',
      yes: '是',
      no: '否',
      previously: '曾经',
      cavities: '蛀牙',
      rootCanal: '根管治疗',
      braces: '牙套',
      implants: '种植牙',
      crowns: '牙冠',
      gumDisease: '牙龈疾病',
      wisdomTeethRemoval: '智齿拔除',
      dentalHistoryNone: '无',
      never: '从不',
      occasionally: '偶尔',
      regularly: '定期',
      mild: '轻微',
      moderate: '中等',
      severe: '严重',
      withinMonth: '一个月以内',
      within6months: '6个月以内',
      within1year: '1年以内',
      over1year: '1年以上',
      morningBrushing: '早晨刷牙',
      eveningBrushing: '晚间刷牙',
      lunchBrushing: '午餐后刷牙',
      sensitivityToothpasteReminder: '敏感牙膏提醒',
      flossingReminder: '牙线提醒',
      mouthwashReminder: '漱口水使用',
      morningOralCare: '基础早晨口腔护理',
      eveningOralCareImportant: '睡前口腔护理（最重要）',
      gumHealthFlossing: '建议使用牙线保护牙龈健康',
      threeDailyBrushing: '建议每天刷牙三次',
      sensitiveTeethReminder: '敏感牙齿建议使用专用牙膏',
      painReliefMouthwash: '建议使用漱口水缓解疼痛',
      longCheckupInterval: '长期未检查，建议加强口腔护理',
      addAlarm: '添加提醒',
      deleteAlarmWarning: '删除推荐的提醒？',
      deleteConfirm: '删除',
      verifyBrushing: '验证刷牙',
      takeBrushPhotoPrompt: '请拍摄湿润的牙刷照片',
      aiWillVerify: '人工智能将自动验证牙刷状态',
      analyzing: '分析中...',
      verificationSuccess: '验证成功！',
      verificationFailed: '验证失败',
      tryAgain: '重试',
      gumHealthWarning: '牙龈肿胀或出血',
      dentalWarningTitle: '⚠️ 牙齿健康警告',
      dentalWarningMsg: '问卷结果表明可能存在严重的牙齿健康问题。建议尽快就医检查。',
      disclaimerTitle: '💡 使用条款',
      disclaimerMsg: '本应用的人工智能诊断仅供参考，不能替代专业牙科治疗。建议咨询牙医。',
      ok: '确定',
      profile: '资料',
      name: '姓名',
      email: '邮箱',
      phone: '电话号码',
      birthDate: '出生日期',
      gender: '性别',
      male: '男性',
      female: '女性',
      other: '其他',
      saveProfile: '保存资料',
      nearbyDentists: '附近牙医',
      nationalDentists: '全国牙医',
      bookAppointment: '预约',
      selectSymptoms: '选择症状',
      selectTeeth: '选择牙齿位置',
      selectDate: '选择日期',
      selectTime: '选择时间',
      confirmBooking: '确认预约',
      appointmentBooked: '已预约',
      rewardPoints: '奖励积分',
      pointHistory: '积分历史',
      redeemPoints: '兑换积分',
      dashboard: '仪表板',
      stats: '统计',
      weeklyBrushing: '周刷牙',
      currentStreak: '当前连续',
      completionRate: '完成率',
      totalVerifications: '周验证',
      pointsEarned: '获得的积分',
      avgBrushingTime: '平均刷牙时间',
      bestStreak: '最佳记录',
      achievements: '成就徽章',
      nextAlarm: '下一个提醒',
      simulate: '模拟',
      verifyNow: '立即验证',
      dismiss: '关闭',
      consecutiveDays: '连续天数',
      minutes: '分',
      seconds: '秒',
      sevenDayStreak: '7日连续 🏆',
      firstVerification: '首次验证 ⭐',
      surveyComplete: '问卷完成 📋',
      thirtyDayGoal: '30天目标 🎯',
      locked: '锁定',
      points: '积分',
      shop: '商店',
      social: '社交',
      stats: '统计',
      history: '历史',
      pointsTab: '积分',
      shopTab: '商店',
      buyNow: '立即购买',
      usePoints: '使用积分',
      watch: '观看',
      pointsDeducted: '积分已扣除',
      orderPlaced: '订单已提交!',
      sharePost: '分享帖子',
      copyLink: '复制链接',
      shareToSocial: '分享到社交媒体',
      helpCenter: '帮助中心',
      customerService: '客户服务',
      appInfo: '应用信息',
      appName: '刷牙提醒',
      version: '版本',
      developer: '开发者',
      about: '关于',
      faq: '常见问题',
      howPhotoverificationWorks: '照片验证如何工作?',
      howAlarmsAreGenerated: '警报如何生成?',
      howToEarnPoints: '我如何赚取积分?',
      canIChangeAlarmTimes: '我可以更改警报时间吗?',
      howDoesAIWork: 'AI分析如何工作?',
      answer: '答案',
      photoVerificationAnswer: '该应用拍摄湿牙刷的照片，AI实时验证刷牙完成情况。',
      alarmsAnswer: '根据您的问卷答案和牙齿健康情况自动生成警报。',
      pointsAnswer: '通过刷牙验证、发帖、连续记录成就等活动赚取积分。',
      alarmTimesAnswer: '是的，您可以在设置中自定义每个警报的时间。',
      aiAnalysisAnswer: 'AI分析牙刷的湿度和刷牙动作来确定完成情况。',
      currentPassword: '当前密码',
      newPassword: '新密码',
      confirmPassword: '确认密码',
      changePasswordSuccess: '密码已成功更改!',
      updateEmail: '更新电子邮件',
      emailUpdateSuccess: '电子邮件已成功更新!',
      newEmail: '新电子邮件',
      message: '消息',
      send: '发送',
      messageSent: '消息已发送!',
      brushingVerified: '刷牙已验证',
      surveyCompletedPoints: '问卷已完成',
      flossing: '使用牙线',
      mouthwash: '漱口水',
      postShared: '帖子已分享',
      symptoms: ['疼痛', '敏感', '牙龈肿胀或出血', '牙齿松动', '可能有蛀牙', '牙齿破损', '需要洗牙', '定期检查'],
    }
  };

  const L = translations[language];

  // Profile data
  const [profile, setProfile] = useState({
    name: '',
    email: '',
    phone: '',
    birthDate: '',
    gender: '',
    profileEmoji: '😊'
  });
  const [editingProfile, setEditingProfile] = useState(false);
  
  // Survey data
  const [surveyData, setSurveyData] = useState({
    lastCheckup: '',
    brushingFrequency: '',
    flossing: '',
    sensitivity: '',
    bleeding: '',
    painLevel: '0',
    painLocation: '',
    brushingDuration: '',
    brushingTechnique: '',
    mouthwashUse: '',
    sugarIntake: '',
    smoking: '',
    dentalHistory: []
  });
  
  // Alarms - empty until survey is completed
  const [alarms, setAlarms] = useState([]);
  const [editingAlarmId, setEditingAlarmId] = useState(null);
  const [showDeleteWarning, setShowDeleteWarning] = useState(null);
  const [verifyingAlarmId, setVerifyingAlarmId] = useState(null);
  const [photoVerificationStep, setPhotoVerificationStep] = useState('prompt'); // 'prompt', 'analyzing', 'success', 'fail'
  const [showAddAlarm, setShowAddAlarm] = useState(false);
  const [newAlarmTime, setNewAlarmTime] = useState('12:00');
  const [newAlarmLabel, setNewAlarmLabel] = useState('');
  
  // Appointments & Booking
  const [appointments, setAppointments] = useState([]);

  const [bookingStep, setBookingStep] = useState('list');
  const [userAddress, setUserAddress] = useState('서울시 강남구 역삼동');
  const [selectedClinic, setSelectedClinic] = useState(null);
  const [selectedTeeth, setSelectedTeeth] = useState([]);
  const [toothSymptoms, setToothSymptoms] = useState({});
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedTime, setSelectedTime] = useState('');

  // Real tracking system
  const [brushingLog, setBrushingLog] = useState({});
  const [bestStreak, setBestStreak] = useState(0);
  const [claimedStreakBonuses, setClaimedStreakBonuses] = useState([]);
  const [achievements, setAchievements] = useState({
    firstVerification: false,
    surveyComplete: false,
    sevenDayStreak: false,
    thirtyDayGoal: false,
    tenVerifications: false,
    firstPost: false
  });

  const [currentTime] = useState(new Date());
  const [activeNotification, setActiveNotification] = useState(null);

  const getNextAlarm = () => {
    if (alarms.length === 0) return null;
    const now = currentTime;
    const currentTimeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    const upcoming = alarms.filter(a => a.enabled && a.time > currentTimeStr).sort((a, b) => a.time.localeCompare(b.time))[0];
    return upcoming || alarms.filter(a => a.enabled)[0];
  };

  const calculateTimeUntil = (alarmTime) => {
    const [h, m] = alarmTime.split(':').map(Number);
    const now = currentTime;
    const alarm = new Date(now);
    alarm.setHours(h, m, 0);
    if (alarm < now) {
      alarm.setDate(alarm.getDate() + 1);
    }
    const diff = alarm - now;
    const hours = Math.floor(diff / 3600000);
    const mins = Math.floor((diff % 3600000) / 60000);
    return { hours, mins };
  };

  // Real tracking helper functions
  const calculateStreak = () => {
    let streak = 0;
    const today = new Date();
    const todayStr = today.toISOString().split('T')[0];
    const todayLog = brushingLog[todayStr];

    if (todayLog && todayLog.verifications > 0) {
      streak = 1;
    }

    let checkDate = new Date(today);
    checkDate.setDate(checkDate.getDate() - 1);

    while (true) {
      const dateStr = checkDate.toISOString().split('T')[0];
      const log = brushingLog[dateStr];
      if (log && log.verifications > 0) {
        streak++;
        checkDate.setDate(checkDate.getDate() - 1);
      } else {
        break;
      }
    }

    return streak;
  };

  const getWeekHistory = () => {
    const today = new Date();
    const dayOfWeek = today.getDay();
    const monday = new Date(today);
    monday.setDate(today.getDate() - ((dayOfWeek + 6) % 7));

    const dayLabels = language === 'ko'
      ? ['월', '화', '수', '목', '금', '토', '일']
      : language === 'en'
      ? ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
      : ['一', '二', '三', '四', '五', '六', '日'];

    return dayLabels.map((label, idx) => {
      const date = new Date(monday);
      date.setDate(monday.getDate() + idx);
      const dateStr = date.toISOString().split('T')[0];
      const todayStr = today.toISOString().split('T')[0];

      if (dateStr > todayStr) {
        return { day: label, status: 'future', date: dateStr };
      }

      const log = brushingLog[dateStr];
      if (!log) {
        return { day: label, status: dateStr === todayStr ? 'today' : 'missed', date: dateStr };
      }

      const enabledAlarms = alarms.filter(a => a.enabled).length;
      const rate = enabledAlarms > 0 ? log.verifications / enabledAlarms : 0;
      if (rate >= 1) {
        return { day: label, status: 'completed', date: dateStr };
      }
      if (rate > 0) {
        return { day: label, status: 'partial', date: dateStr };
      }
      return { day: label, status: dateStr === todayStr ? 'today' : 'missed', date: dateStr };
    });
  };

  const checkAchievements = () => {
    let updated = false;
    const newAchievements = { ...achievements };
    const streak = calculateStreak();
    const totalVerifications = Object.values(brushingLog).reduce((sum, log) => sum + (log.verifications || 0), 0);

    // firstVerification
    if (!newAchievements.firstVerification && totalVerifications > 0) {
      newAchievements.firstVerification = true;
      updated = true;
    }

    // surveyComplete - checked during survey submit
    if (!newAchievements.surveyComplete && surveyCompleted) {
      newAchievements.surveyComplete = true;
      updated = true;
    }

    // sevenDayStreak
    if (!newAchievements.sevenDayStreak && streak >= 7) {
      newAchievements.sevenDayStreak = true;
      updated = true;
    }

    // thirtyDayGoal
    if (!newAchievements.thirtyDayGoal && streak >= 30) {
      newAchievements.thirtyDayGoal = true;
      updated = true;
    }

    // tenVerifications
    if (!newAchievements.tenVerifications && totalVerifications >= 10) {
      newAchievements.tenVerifications = true;
      updated = true;
    }

    // firstPost - will be checked during social posting

    if (updated) {
      setAchievements(newAchievements);
    }

    // Check for streak bonuses
    const milestones = [7, 14, 21, 28, 35, 42];
    milestones.forEach(m => {
      if (streak >= m && !claimedStreakBonuses.includes(m)) {
        addPoints('streak_bonus', 20, language === 'ko' ? `${m}일 연속 기록 보너스` : language === 'en' ? `${m}-day streak bonus` : `${m}天连续记录奖金`);
        setClaimedStreakBonuses(prev => [...prev, m]);
      }
    });

    // Update best streak
    if (streak > bestStreak) {
      setBestStreak(streak);
    }
  };

  const nearbyClinics = [
    { id: 1, name: '서울 스마일 치과', distance: '0.3km', rating: 4.9, reviews: 1234, isAd: true, address: '강남구 역삼동 123-45' },
    { id: 2, name: '강남 프리미엄 치과', distance: '0.5km', rating: 4.8, reviews: 987, isAd: false, address: '강남구 역삼동 678-90' },
    { id: 3, name: '역삼 덴탈 클리닉', distance: '0.8km', rating: 4.7, reviews: 654, isAd: false, address: '강남구 역삼동 234-56' }
  ];
  
  const nationalClinics = [
    { id: 4, name: '서울대 치과병원', location: '서울 종로구', rating: 4.9, reviews: 5432, isAd: true },
    { id: 5, name: '연세 세브란스 치과', location: '서울 서대문구', rating: 4.9, reviews: 4321, isAd: false },
    { id: 6, name: '부산 화이트 치과', location: '부산 해운대구', rating: 4.8, reviews: 2345, isAd: false },
    { id: 7, name: '대구 튼튼 치과', location: '대구 수성구', rating: 4.7, reviews: 1876, isAd: true }
  ];
  
  // symptoms array will be loaded from translations via L.symptoms
  
  // User posts
  const [userPosts, setUserPosts] = useState([
    { id: 1, image: '🦷', caption: '아침 양치 완료! #양치알리미 #건강한치아', likes: 42, comments: 8, points: 50, date: '2026-03-01' },
    { id: 2, image: '✨', caption: 'Day 30 streak! #양치알리미 #DentalCare', likes: 67, comments: 12, points: 50, date: '2026-02-28' }
  ]);
  
  // Dental products
  const dentalProducts = [
    { id: 1, name: '오랄비 프로 전동칫솔', price: 89000, image: '🪥', category: 'Toothbrush', rating: 4.8, reviews: 2340 },
    { id: 2, name: '필립스 소닉케어', price: 125000, image: '🪥', category: 'Toothbrush', rating: 4.9, reviews: 1890 },
    { id: 3, name: '센소다인 치약 (민감성)', price: 8500, image: '🧴', category: 'Toothpaste', rating: 4.7, reviews: 3421 },
    { id: 4, name: '리스테린 구강청결제', price: 12000, image: '💧', category: 'Mouthwash', rating: 4.6, reviews: 2156 },
    { id: 5, name: '워터픽 물치실', price: 78000, image: '💦', category: 'Flosser', rating: 4.8, reviews: 1567 },
    { id: 6, name: '치실 (50m)', price: 4500, image: '🧵', category: 'Floss', rating: 4.5, reviews: 4231 },
    { id: 7, name: '혀클리너', price: 6000, image: '👅', category: 'Accessories', rating: 4.4, reviews: 892 },
    { id: 8, name: '미백 치약', price: 15000, image: '✨', category: 'Toothpaste', rating: 4.7, reviews: 1234 }
  ];
  
  // Social feed — fetched from backend
  const [socialFeed, setSocialFeed] = useState([]);
  const [socialSearchQuery, setSocialSearchQuery] = useState('');
  const [socialPlatformFilter, setSocialPlatformFilter] = useState('all');
  const [socialLoading, setSocialLoading] = useState(false);
  const [socialLoaded, setSocialLoaded] = useState(false);

  // Tips
  const [currentTip, setCurrentTip] = useState(null);

  // Settings
  const [settings, setSettings] = useState({
    notifications: true,
    sound: true,
    vibration: true,
    theme: 'light',
    autoBackup: true,
    photoQuality: 'high'
  });

  const isDark = settings.theme === 'dark';
  // Use inline styles for dark mode since dynamic Tailwind classes may not be available
  const s = {
    bg: { backgroundColor: isDark ? '#111827' : '#f9fafb' },
    card: { backgroundColor: isDark ? '#1f2937' : '#ffffff' },
    sectionBg: { backgroundColor: isDark ? '#374151' : '#f9fafb' },
    input: { backgroundColor: isDark ? '#374151' : '#ffffff', borderColor: isDark ? '#4b5563' : '#d1d5db', color: isDark ? '#f3f4f6' : '#1f2937' },
    modal: { backgroundColor: isDark ? '#1f2937' : '#ffffff' },
    tag: { backgroundColor: isDark ? '#374151' : '#f9fafb' },
  };
  const t = {
    bg: isDark ? 'bg-gray-900' : 'bg-gray-50',
    card: isDark ? 'bg-gray-800' : 'bg-white',
    cardBorder: isDark ? 'border-gray-700' : 'border-gray-200',
    text: isDark ? 'text-gray-100' : 'text-gray-800',
    textSecondary: isDark ? 'text-gray-400' : 'text-gray-600',
    textMuted: isDark ? 'text-gray-500' : 'text-gray-500',
    input: isDark ? 'bg-gray-700 border-gray-600 text-gray-100' : 'bg-white border-gray-300 text-gray-800',
    sectionBg: isDark ? 'bg-gray-800' : 'bg-gray-50',
    divider: isDark ? 'divide-gray-700' : 'divide-y',
    tagBg: isDark ? 'bg-gray-700' : 'bg-gray-50',
    modalBg: isDark ? 'bg-gray-800' : 'bg-white',
    shadow: isDark ? '' : 'shadow-md',
  };

  const handleLogin = async (provider) => {
    try {
      const data = await api.demoLogin(provider);
      setUserName(data.user.name);
      setProfile(prev => ({ ...prev, ...data.user }));
      setIsLoggedIn(true);
      // Check if survey is completed
      const surveyRes = await api.getSurvey();
      if (surveyRes.completed) {
        setSurveyCompleted(true);
        const alarmsRes = await api.getAlarms();
        setAlarms(alarmsRes.alarms.map(a => ({
          ...a, isRecommended: a.is_recommended, subItems: a.sub_items || []
        })));
        setCurrentScreen('home');
      } else {
        setCurrentScreen('survey');
      }
      // Load rewards
      const rewardsRes = await api.getRewards();
      setRewardPoints(rewardsRes.total_points);
      setPointsHistory(rewardsRes.history);
      // Load settings
      const settingsRes = await api.getSettings();
      setSettings(prev => ({ ...prev, ...settingsRes.settings }));
    } catch (e) {
      console.error('Login failed:', e);
      alert('Login failed. Please try again.');
    }
  };

  // Check if user has severe dental issues
  const hasSevereDentalIssue = () => {
    const hasSensitivity = surveyData.sensitivity === 'yes';
    const hasBleeding = surveyData.bleeding === 'yes';
    const painLevel = parseInt(surveyData.painLevel) || 0;
    const noFlossing = surveyData.flossing === 'no';

    // Severe: high pain + multiple symptoms
    let severityScore = 0;
    if (painLevel >= 7) severityScore += 3;
    else if (painLevel >= 4) severityScore += 1;
    if (hasSensitivity) severityScore += 1;
    if (hasBleeding) severityScore += 2;
    if (noFlossing && hasBleeding) severityScore += 1;

    return severityScore >= 3;
  };

  const handleSurveySubmitCheck = () => {
    if (hasSevereDentalIssue()) {
      setShowDentalWarning(true);
    } else {
      handleSurveySubmit();
    }
  };

  const handleSurveySubmit = async () => {
    try {
      const res = await api.submitSurvey({
        last_checkup: surveyData.lastCheckup,
        brushing_frequency: surveyData.brushingFrequency,
        flossing: surveyData.flossing,
        sensitivity: surveyData.sensitivity,
        bleeding: surveyData.bleeding,
        pain_level: surveyData.painLevel,
        pain_location: surveyData.painLocation,
        brushing_duration: surveyData.brushingDuration,
        brushing_technique: surveyData.brushingTechnique,
        mouthwash_use: surveyData.mouthwashUse,
        sugar_intake: surveyData.sugarIntake,
        smoking: surveyData.smoking,
        dental_history: surveyData.dentalHistory,
        language
      });
      setSurveyCompleted(true);
      setAchievements(prev => ({ ...prev, surveyComplete: true }));
      // Reload alarms from server
      const alarmsRes = await api.getAlarms();
      setAlarms(alarmsRes.alarms.map(a => ({
        ...a, isRecommended: a.is_recommended, subItems: a.sub_items || []
      })));
      // Refresh points
      const rewardsRes = await api.getRewards();
      setRewardPoints(rewardsRes.total_points);
      setPointsHistory(rewardsRes.history);
      setCurrentScreen('home');
    } catch (e) {
      console.error('Survey submit failed:', e);
    }
  };

  // addPoints: refresh from server after any point-awarding action
  const refreshPoints = async () => {
    try {
      const res = await api.getRewards();
      setRewardPoints(res.total_points);
      setPointsHistory(res.history);
    } catch (e) { /* ignore */ }
  };

  const deduplicateFeed = (items) => {
    const seen = new Set();
    return items.filter(item => {
      const key = item.external_id || item.id || item.title;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  };

  // Load social feed from backend
  const loadSocialFeed = useCallback(async (platform, forceRefresh) => {
    setSocialLoading(true);
    try {
      let res;
      if (forceRefresh) {
        res = await api.refreshFeed(language);
        setSocialFeed(deduplicateFeed(res.feed || []));
      } else {
        res = await api.getFeed(platform || socialPlatformFilter, language);
        setSocialFeed(deduplicateFeed(res.feed || []));
      }
    } catch (e) {
      console.error('Feed load failed:', e);
    } finally {
      setSocialLoading(false);
      setSocialLoaded(true);
    }
  }, [language, socialPlatformFilter]);

  const handleSocialSearch = async () => {
    if (!socialSearchQuery.trim()) return;
    setSocialLoading(true);
    try {
      const res = await api.searchContent(socialSearchQuery, socialPlatformFilter === 'all' ? 'youtube' : socialPlatformFilter);
      setSocialFeed(deduplicateFeed(res.results || []));
    } catch (e) {
      console.error('Search failed:', e);
    } finally {
      setSocialLoading(false);
    }
  };

  // Keep local addPoints for UI responsiveness, but also sync with server
  const addPoints = (action, points, description) => {
    setRewardPoints(prev => prev + points);
    const newEntry = { id: Date.now(), action, points, date: new Date().toISOString().split('T')[0], description };
    setPointsHistory(prev => [newEntry, ...prev]);
  };

  const handlePhotoVerification = (alarmId) => {
    setPhotoVerificationStep('analyzing');
    // Call backend for real verification
    setTimeout(async () => {
      try {
        const res = await api.verifyAlarm(alarmId, language);
        if (res.success) {
          setPhotoVerificationStep('success');
          setTimeout(async () => {
            // Reload alarms from server
            const alarmsRes = await api.getAlarms();
            setAlarms(alarmsRes.alarms.map(a => ({
              ...a, isRecommended: a.is_recommended, subItems: a.sub_items || []
            })));
            await refreshPoints();
            setVerifyingAlarmId(null);
            setPhotoVerificationStep('prompt');
            setShowPhotoModal(false);
            refreshDashboard();
          }, 1500);
        } else {
          setPhotoVerificationStep('fail');
        }
      } catch (e) {
        setPhotoVerificationStep('fail');
      }
    }, 1000);
  };

  const handleDeleteAlarm = (alarm) => {
    if (alarm.isRecommended) {
      setShowDeleteWarning(alarm.id);
    } else {
      api.deleteAlarm(alarm.id).then(() => {
        setAlarms(prev => prev.filter(a => a.id !== alarm.id));
      });
    }
  };

  const confirmDeleteAlarm = (alarmId) => {
    api.deleteAlarm(alarmId).then(() => {
      setAlarms(prev => prev.filter(a => a.id !== alarmId));
      setShowDeleteWarning(null);
    });
  };

  const renderLogin = () => (
    <div className="min-h-full bg-gradient-to-br from-blue-400 via-blue-500 to-purple-600 flex flex-col items-center justify-center p-6 pt-10">
      <div className="text-center mb-12">
        <div className="text-6xl mb-4">🦷</div>
        <h1 className="text-4xl font-bold text-white mb-2">{L.appTitle}</h1>
        <p className="text-2xl text-blue-100 mb-1">{L.appSubtitle}</p>
        <p className="text-blue-100 text-lg">{L.appDescription}</p>
      </div>

      <div className="w-full max-w-md space-y-4">
        <button
          onClick={() => handleLogin('kakao')}
          className="w-full bg-yellow-400 hover:bg-yellow-500 text-gray-900 font-semibold py-4 rounded-xl flex items-center justify-center gap-3 transition-all shadow-lg"
        >
          <div className="w-6 h-6 bg-gray-900 rounded-full"></div>
          {L.loginKakao}
        </button>

        <button
          onClick={() => handleLogin('google')}
          className="w-full bg-white hover:bg-gray-50 text-gray-900 font-semibold py-4 rounded-xl flex items-center justify-center gap-3 transition-all shadow-lg"
        >
          <div className="w-6 h-6 bg-gradient-to-r from-blue-500 to-red-500 rounded-full"></div>
          {L.loginGoogle}
        </button>
      </div>

      <div className="w-full max-w-md flex gap-2 mt-8 justify-center">
        <button
          onClick={() => setLanguage('ko')}
          className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${language === 'ko' ? 'bg-white text-blue-600' : 'bg-white/20 text-white hover:bg-white/30'}`}
        >
          한국어
        </button>
        <button
          onClick={() => setLanguage('en')}
          className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${language === 'en' ? 'bg-white text-blue-600' : 'bg-white/20 text-white hover:bg-white/30'}`}
        >
          English
        </button>
        <button
          onClick={() => setLanguage('zh')}
          className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${language === 'zh' ? 'bg-white text-blue-600' : 'bg-white/20 text-white hover:bg-white/30'}`}
        >
          中文
        </button>
      </div>

      <p className="text-blue-100 text-sm mt-8 text-center max-w-xs">
        {language === 'ko' && '계속 진행하시면 서비스 약관 및 개인정보 처리방침에 동의하는 것으로 간주됩니다'}
        {language === 'en' && 'By continuing, you agree to the Terms of Service and Privacy Policy'}
        {language === 'zh' && '继续表示您同意服务条款和隐私政策'}
      </p>
    </div>
  );

  const renderSurvey = () => (
    <div className={`${t.bg} pb-4 min-h-full overflow-hidden`} style={s.bg}>
      <div className="bg-gradient-to-r from-blue-500 to-purple-600 text-white p-6 pt-12 shadow-lg">
        <h2 className="text-2xl font-bold">{language === 'ko' ? '치아 건강 설문' : language === 'en' ? 'Dental Health Survey' : '牙齿健康问卷'}</h2>
        <p className="text-blue-100 mt-1">{language === 'ko' ? '맞춤형 케어를 위한 정보 입력' : language === 'en' ? 'Information for personalized care' : '个性化护理信息'}</p>
      </div>

      <div className="p-4 space-y-4">
        {/* Last Dental Checkup */}
        <div>
          <label className={`block ${t.text} font-semibold mb-2`}>{L.lastCheckup}</label>
          <select
            className={`w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 ${t.input}`}
            value={surveyData.lastCheckup}
            onChange={(e) => setSurveyData({...surveyData, lastCheckup: e.target.value})}
          >
            <option value="">{language === 'ko' ? '선택하세요...' : language === 'en' ? 'Select...' : '选择...'}</option>
            <option value="1-3months">{language === 'ko' ? '1-3개월 전' : language === 'en' ? '1-3 months ago' : '1-3个月前'}</option>
            <option value="3-6months">{language === 'ko' ? '3-6개월 전' : language === 'en' ? '3-6 months ago' : '3-6个月前'}</option>
            <option value="6-12months">{language === 'ko' ? '6-12개월 전' : language === 'en' ? '6-12 months ago' : '6-12个月前'}</option>
            <option value="over1year">{L.over1year}</option>
          </select>
        </div>

        {/* Brushing Frequency */}
        <div>
          <label className={`block ${t.text} font-semibold mb-2`}>{L.brushingFrequency}</label>
          <select
            className={`w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 ${t.input}`}
            value={surveyData.brushingFrequency}
            onChange={(e) => setSurveyData({...surveyData, brushingFrequency: e.target.value})}
          >
            <option value="">{language === 'ko' ? '선택하세요...' : language === 'en' ? 'Select...' : '选择...'}</option>
            <option value="once">{language === 'ko' ? '하루 1회' : language === 'en' ? 'Once daily' : '每天一次'}</option>
            <option value="twice">{language === 'ko' ? '하루 2회' : language === 'en' ? 'Twice daily' : '每天两次'}</option>
            <option value="thrice">{language === 'ko' ? '하루 3회' : language === 'en' ? 'Three times daily' : '每天三次'}</option>
            <option value="more">{language === 'ko' ? '3회 이상' : language === 'en' ? 'More than 3 times' : '三次以上'}</option>
          </select>
        </div>

        {/* Brushing Duration */}
        <div>
          <label className={`block ${t.text} font-semibold mb-2`}>{L.brushingDuration}</label>
          <select
            className={`w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 ${t.input}`}
            value={surveyData.brushingDuration}
            onChange={(e) => setSurveyData({...surveyData, brushingDuration: e.target.value})}
          >
            <option value="">{language === 'ko' ? '선택하세요...' : language === 'en' ? 'Select...' : '选择...'}</option>
            <option value="under1min">{L.underOneMin}</option>
            <option value="1to2min">{L.oneToTwoMin}</option>
            <option value="2to3min">{L.twoToThreeMin}</option>
            <option value="over3min">{L.overThreeMin}</option>
          </select>
        </div>

        {/* Brushing Technique */}
        <div>
          <label className={`block ${t.text} font-semibold mb-2`}>{L.brushingTechnique}</label>
          <select
            className={`w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 ${t.input}`}
            value={surveyData.brushingTechnique}
            onChange={(e) => setSurveyData({...surveyData, brushingTechnique: e.target.value})}
          >
            <option value="">{language === 'ko' ? '선택하세요...' : language === 'en' ? 'Select...' : '选择...'}</option>
            <option value="circular">{L.circularTechnique}</option>
            <option value="backforth">{L.backAndForthTechnique}</option>
            <option value="updown">{L.upAndDownTechnique}</option>
            <option value="notsure">{L.notSure}</option>
          </select>
        </div>

        {/* Flossing */}
        <div>
          <label className={`block ${t.text} font-semibold mb-2`}>{L.flossing}</label>
          <div className="flex gap-4">
            <button
              onClick={() => setSurveyData({...surveyData, flossing: 'yes'})}
              className={`flex-1 p-3 rounded-lg border-2 transition-all ${
                surveyData.flossing === 'yes' ? 'border-blue-500 bg-blue-50 text-blue-700' : `border-${isDark ? 'gray-600' : 'gray-300'}`
              }`}
            >
              {L.yes}
            </button>
            <button
              onClick={() => setSurveyData({...surveyData, flossing: 'no'})}
              className={`flex-1 p-3 rounded-lg border-2 transition-all ${
                surveyData.flossing === 'no' ? 'border-blue-500 bg-blue-50 text-blue-700' : `border-${isDark ? 'gray-600' : 'gray-300'}`
              }`}
            >
              {L.no}
            </button>
          </div>
        </div>

        {/* Mouthwash Usage */}
        <div>
          <label className={`block ${t.text} font-semibold mb-2`}>{L.mouthwashUse}</label>
          <div className="flex gap-4">
            <button
              onClick={() => setSurveyData({...surveyData, mouthwashUse: 'yes'})}
              className={`flex-1 p-3 rounded-lg border-2 transition-all ${
                surveyData.mouthwashUse === 'yes' ? 'border-blue-500 bg-blue-50 text-blue-700' : `border-${isDark ? 'gray-600' : 'gray-300'}`
              }`}
            >
              {L.yes}
            </button>
            <button
              onClick={() => setSurveyData({...surveyData, mouthwashUse: 'no'})}
              className={`flex-1 p-3 rounded-lg border-2 transition-all ${
                surveyData.mouthwashUse === 'no' ? 'border-blue-500 bg-blue-50 text-blue-700' : `border-${isDark ? 'gray-600' : 'gray-300'}`
              }`}
            >
              {L.no}
            </button>
          </div>
        </div>

        {/* Tooth Sensitivity */}
        <div>
          <label className={`block ${t.text} font-semibold mb-2`}>{L.sensitivity}</label>
          <div className="flex gap-4">
            <button
              onClick={() => setSurveyData({...surveyData, sensitivity: 'yes'})}
              className={`flex-1 p-3 rounded-lg border-2 transition-all ${
                surveyData.sensitivity === 'yes' ? 'border-blue-500 bg-blue-50 text-blue-700' : `border-${isDark ? 'gray-600' : 'gray-300'}`
              }`}
            >
              {L.yes}
            </button>
            <button
              onClick={() => setSurveyData({...surveyData, sensitivity: 'no'})}
              className={`flex-1 p-3 rounded-lg border-2 transition-all ${
                surveyData.sensitivity === 'no' ? 'border-blue-500 bg-blue-50 text-blue-700' : `border-${isDark ? 'gray-600' : 'gray-300'}`
              }`}
            >
              {L.no}
            </button>
          </div>
        </div>

        {/* Gum Bleeding */}
        <div>
          <label className={`block ${t.text} font-semibold mb-2`}>{L.bleeding}</label>
          <div className="flex gap-4">
            <button
              onClick={() => setSurveyData({...surveyData, bleeding: 'yes'})}
              className={`flex-1 p-3 rounded-lg border-2 transition-all ${
                surveyData.bleeding === 'yes' ? 'border-blue-500 bg-blue-50 text-blue-700' : `border-${isDark ? 'gray-600' : 'gray-300'}`
              }`}
            >
              {L.yes}
            </button>
            <button
              onClick={() => setSurveyData({...surveyData, bleeding: 'no'})}
              className={`flex-1 p-3 rounded-lg border-2 transition-all ${
                surveyData.bleeding === 'no' ? 'border-blue-500 bg-blue-50 text-blue-700' : `border-${isDark ? 'gray-600' : 'gray-300'}`
              }`}
            >
              {L.no}
            </button>
          </div>
        </div>

        {/* Pain Level */}
        <div>
          <label className={`block ${t.text} font-semibold mb-2`}>{L.painLevel}</label>
          <input
            type="range"
            min="0"
            max="10"
            value={surveyData.painLevel}
            onChange={(e) => setSurveyData({...surveyData, painLevel: e.target.value})}
            className="w-full"
          />
          <div className={`flex justify-between text-sm ${t.textSecondary} mt-1`}>
            <span>{language === 'ko' ? '통증 없음' : language === 'en' ? 'No pain' : '无痛'}</span>
            <span className="font-bold text-lg text-blue-600">{surveyData.painLevel || 0}</span>
            <span>{language === 'ko' ? '심한 통증' : language === 'en' ? 'Severe pain' : '严重疼痛'}</span>
          </div>
        </div>

        {/* Pain Location */}
        <div>
          <label className={`block ${t.text} font-semibold mb-2`}>{L.painLocation}</label>
          <input
            type="text"
            placeholder={language === 'ko' ? '예: 왼쪽 위 어금니, 앞니 등...' : language === 'en' ? 'E.g., upper left molar, front teeth...' : '例如：左上磨牙、前牙等...'}
            className={`w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 ${t.input}`}
            value={surveyData.painLocation}
            onChange={(e) => setSurveyData({...surveyData, painLocation: e.target.value})}
          />
        </div>

        {/* Sugar Intake */}
        <div>
          <label className={`block ${t.text} font-semibold mb-2`}>{L.sugarIntake}</label>
          <select
            className={`w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 ${t.input}`}
            value={surveyData.sugarIntake}
            onChange={(e) => setSurveyData({...surveyData, sugarIntake: e.target.value})}
          >
            <option value="">{language === 'ko' ? '선택하세요...' : language === 'en' ? 'Select...' : '选择...'}</option>
            <option value="rarely">{L.rarely}</option>
            <option value="once_twice_daily">{L.oneTwoDailyTimes}</option>
            <option value="three_or_more">{L.threeOrMoreDaily}</option>
          </select>
        </div>

        {/* Smoking */}
        <div>
          <label className={`block ${t.text} font-semibold mb-2`}>{L.smoking}</label>
          <div className="flex gap-4">
            <button
              onClick={() => setSurveyData({...surveyData, smoking: 'yes'})}
              className={`flex-1 p-3 rounded-lg border-2 transition-all ${
                surveyData.smoking === 'yes' ? 'border-blue-500 bg-blue-50 text-blue-700' : `border-${isDark ? 'gray-600' : 'gray-300'}`
              }`}
            >
              {L.yes}
            </button>
            <button
              onClick={() => setSurveyData({...surveyData, smoking: 'no'})}
              className={`flex-1 p-3 rounded-lg border-2 transition-all ${
                surveyData.smoking === 'no' ? 'border-blue-500 bg-blue-50 text-blue-700' : `border-${isDark ? 'gray-600' : 'gray-300'}`
              }`}
            >
              {L.no}
            </button>
            <button
              onClick={() => setSurveyData({...surveyData, smoking: 'previously'})}
              className={`flex-1 p-3 rounded-lg border-2 transition-all ${
                surveyData.smoking === 'previously' ? 'border-blue-500 bg-blue-50 text-blue-700' : `border-${isDark ? 'gray-600' : 'gray-300'}`
              }`}
            >
              {L.previously}
            </button>
          </div>
        </div>

        {/* Dental History */}
        <div>
          <label className={`block ${t.text} font-semibold mb-2`}>{L.dentalHistory}</label>
          <div className="space-y-2">
            {[
              { value: 'cavities', label: L.cavities },
              { value: 'rootcanal', label: L.rootCanal },
              { value: 'braces', label: L.braces },
              { value: 'implants', label: L.implants },
              { value: 'crowns', label: L.crowns },
              { value: 'gumdisease', label: L.gumDisease },
              { value: 'wisdomteeth', label: L.wisdomTeethRemoval },
              { value: 'none', label: L.dentalHistoryNone }
            ].map(item => (
              <label key={item.value} className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-all ${
                surveyData.dentalHistory.includes(item.value)
                  ? 'border-blue-500 bg-blue-50'
                  : `border-${isDark ? 'gray-600' : 'gray-300'}`
              }`}>
                <input
                  type="checkbox"
                  checked={surveyData.dentalHistory.includes(item.value)}
                  onChange={(e) => {
                    if (e.target.checked) {
                      setSurveyData({
                        ...surveyData,
                        dentalHistory: [...surveyData.dentalHistory, item.value]
                      });
                    } else {
                      setSurveyData({
                        ...surveyData,
                        dentalHistory: surveyData.dentalHistory.filter(v => v !== item.value)
                      });
                    }
                  }}
                  className="w-4 h-4 cursor-pointer"
                />
                <span className={`font-medium ${t.text}`}>{item.label}</span>
              </label>
            ))}
          </div>
        </div>

        <button
          onClick={handleSurveySubmitCheck}
          className="w-full bg-gradient-to-r from-blue-500 to-purple-600 text-white font-semibold py-4 rounded-xl hover:shadow-lg transition-all"
        >
          {language === 'ko' ? '설문 완료 및 알람 설정하기' : language === 'en' ? 'Complete Survey & Set Alarms' : '完成问卷并设置提醒'}
        </button>
      </div>
    </div>
  );

  const renderHome = () => {
    const nextAlarm = getNextAlarm();
    const timeUntilAlarm = nextAlarm ? calculateTimeUntil(nextAlarm.time) : null;

    return (
    <div className={`${t.bg} pb-4 min-h-full overflow-hidden`} style={s.bg}>
      {activeNotification && (
        <div className="fixed top-0 left-0 right-0 bg-gradient-to-r from-blue-500 to-blue-600 text-white p-4 shadow-lg z-50" style={{animation: 'slideDown 0.3s ease-out'}}>
          <style>{`@keyframes slideDown { from { transform: translateY(-100%); } to { transform: translateY(0); } }`}</style>
          <div className="max-w-md mx-auto flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Bell size={20} />
              <div>
                <p className="font-semibold text-sm">{activeNotification.label}</p>
                <p className="text-xs text-blue-100">{activeNotification.time}</p>
              </div>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => {
                  setVerifyingAlarmId(activeNotification.id);
                  setPhotoVerificationStep('prompt');
                  setShowPhotoModal(true);
                }}
                className="bg-white text-blue-600 px-3 py-1 rounded text-xs font-semibold hover:bg-blue-50"
              >
                {L.verifyNow}
              </button>
              <button
                onClick={() => setActiveNotification(null)}
                className="text-white hover:bg-white/20 p-1 rounded"
              >
                <X size={16} />
              </button>
            </div>
          </div>
        </div>
      )}
      <div className="bg-gradient-to-r from-blue-500 to-purple-600 text-white p-6 pt-12 shadow-lg">
        <div className="flex justify-between items-center mb-4">
          <div>
            <h2 className="text-2xl font-bold">{userName}{language === 'ko' ? '님, 안녕하세요!' : language === 'en' ? ', Welcome!' : '，欢迎！'} 👋</h2>
            <p className="text-blue-100 mt-1">{language === 'ko' ? '오늘도 건강한 치아 관리' : language === 'en' ? 'Keep your teeth healthy' : '保持牙齿健康'}</p>
          </div>
          <button
            onClick={() => {
              api.logout().catch(() => {});
              setIsLoggedIn(false);
              setCurrentScreen('login');
            }}
            className="p-2 hover:bg-white/20 rounded-lg transition-all"
          >
            <LogOut size={24} />
          </button>
        </div>

        {nextAlarm && timeUntilAlarm && (
          <div className="bg-white/20 backdrop-blur-sm rounded-full px-4 py-2 text-sm inline-block mt-2">
            <Bell size={14} className="inline mr-2" />
            {language === 'ko' ? `다음 알람: ${timeUntilAlarm.hours}시간 ${timeUntilAlarm.mins}분 후` :
             language === 'en' ? `Next alarm: in ${timeUntilAlarm.hours}h ${timeUntilAlarm.mins}m` :
             `下一个提醒：${timeUntilAlarm.hours}小时${timeUntilAlarm.mins}分钟后`}
          </div>
        )}

        {!surveyCompleted && (
          <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 mt-4">
            <p className="font-semibold mb-2">📋 {language === 'ko' ? '건강 설문을 완료해주세요' : language === 'en' ? 'Please complete the health survey' : '请完成健康问卷'}</p>
            <button
              onClick={() => setCurrentScreen('survey')}
              className="text-sm bg-white text-blue-600 px-4 py-2 rounded-lg hover:bg-blue-50 transition-all"
            >
              {language === 'ko' ? '설문 시작하기' : language === 'en' ? 'Start Survey' : '开始问卷'}
            </button>
          </div>
        )}
      </div>

      <div className="p-4 space-y-4">
        <div className={`${t.card} rounded-xl ${t.shadow} p-4`}>
          <h3 className={`font-bold text-lg mb-4 flex items-center gap-2 ${t.text}`}>
            <Check className="text-green-500" size={24} />
            {language === 'ko' ? '오늘의 진행상황' : language === 'en' ? "Today's Progress" : '今天的进度'}
          </h3>
          {alarms.length === 0 ? (
            <div className="text-center py-4">
              <p className={`${t.textSecondary} text-sm`}>
                {surveyCompleted ? (language === 'ko' ? '알람이 없습니다. 알람 탭에서 추가하세요.' : language === 'en' ? 'No alarms. Add one in the Alarms tab.' : '没有提醒。在提醒标签中添加一个。') : (language === 'ko' ? '설문을 완료하면 맞춤 알람이 생성됩니다.' : language === 'en' ? 'Custom alarms will be created after completing the survey.' : '完成问卷后，将创建自定义提醒。')}
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {alarms.filter(a => a.enabled).sort((a, b) => a.time.localeCompare(b.time)).map(alarm => (
                <div key={alarm.id} className={`flex items-center justify-between p-3 ${t.sectionBg} rounded-lg`}>
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                      alarm.verified ? 'bg-green-100 text-green-600' : `${isDark ? 'bg-gray-700 text-gray-400' : 'bg-gray-200 text-gray-400'}`
                    }`}>
                      {alarm.verified ? <Check size={20} /> : <Clock size={20} />}
                    </div>
                    <div>
                      <p className={`font-semibold ${t.text}`}>{alarm.label}</p>
                      <p className={`text-sm ${t.textSecondary}`}>{alarm.time}</p>
                    </div>
                  </div>
                  {!alarm.verified && (
                    <button
                      onClick={() => {
                        setVerifyingAlarmId(alarm.id);
                        setPhotoVerificationStep('prompt');
                        setShowPhotoModal(true);
                      }}
                      className="bg-blue-500 text-white px-3 py-2 rounded-lg text-xs hover:bg-blue-600 transition-all flex-shrink-0 whitespace-nowrap"
                    >
                      {language === 'ko' ? '인증하기' : language === 'en' ? 'Verify' : '验证'}
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="grid grid-cols-2 gap-4">
          <button
            onClick={() => setCurrentScreen('alarms')}
            className={`${t.card} rounded-xl ${t.shadow} p-4 hover:shadow-lg transition-all`}
          >
            <Bell className="text-blue-500 mb-2" size={32} />
            <p className={`font-semibold ${t.text}`}>{L.alarms}</p>
            <p className={`text-xs ${t.textSecondary} mt-1`}>{alarms.filter(a => a.enabled).length}{language === 'ko' ? '개 활성' : language === 'en' ? ' active' : '个活跃'}</p>
          </button>

          <button
            onClick={() => {
              setBookingStep('list');
              setCurrentScreen('appointments');
            }}
            className={`${t.card} rounded-xl ${t.shadow} p-4 hover:shadow-lg transition-all`}
          >
            <Calendar className="text-purple-500 mb-2" size={32} />
            <p className={`font-semibold ${t.text}`}>{L.appointments}</p>
            <p className={`text-xs ${t.textSecondary} mt-1`}>{appointments.length}{language === 'ko' ? '개 예정' : language === 'en' ? ' scheduled' : '个已安排'}</p>
          </button>
        </div>

        <button
          onClick={() => setCurrentScreen('dashboard')}
          className={`w-full ${t.card} rounded-xl ${t.shadow} p-4 hover:shadow-lg transition-all`}
        >
          <div className="flex items-start justify-between">
            <div className="text-left">
              <div className="flex items-center gap-2 mb-2">
                <BarChart2 className="text-blue-500" size={28} />
              </div>
              <p className={`font-semibold ${t.text} text-lg`}>{L.dashboard}</p>
              <p className={`text-xs ${t.textSecondary} mt-1`}>{language === 'ko' ? '주간 통계 및 배지' : language === 'en' ? 'Weekly stats & badges' : '周统计和徽章'}</p>
            </div>
            <ChevronRight className={t.textSecondary} size={20} />
          </div>
        </button>

        <div className="bg-gradient-to-br from-green-400 to-emerald-500 rounded-xl shadow-md p-5 text-white">
          <h3 className="font-bold text-lg mb-2">💡 {language === 'ko' ? '오늘의 팁' : language === 'en' ? "Today's Tip" : '今天的提示'}</h3>
          <p className="text-green-50 text-sm leading-relaxed">
            {currentTip ? currentTip.text : (language === 'ko' ? '하루 2회, 최소 2분간 양치하세요. 부드러운 원형 동작으로 잇몸을 보호하세요.' : language === 'en' ? 'Brush twice daily for at least 2 minutes. Use gentle circular motions to protect your gums.' : '每天刷两次，至少刷2分钟。用温和的圆形动作保护牙龈。')}
          </p>
          {currentTip?.source && (
            <p className="text-green-100/70 text-xs mt-2">{language === 'ko' ? '출처' : language === 'en' ? 'Source' : '来源'}: {currentTip.source}</p>
          )}
        </div>
      </div>
    </div>
    );
  };

  const renderDashboard = () => {
    // Check achievements on dashboard render
    checkAchievements();

    const enabledAlarms = alarms.filter(a => a.enabled);
    const verifiedCount = enabledAlarms.filter(a => a.verified).length;
    const completionRate = enabledAlarms.length > 0 ? Math.round((verifiedCount / enabledAlarms.length) * 100) : 0;

    const circumference = 2 * Math.PI * 50;
    const strokeDashoffset = circumference - (completionRate / 100) * circumference;

    const handleSimulateAlarm = () => {
      const unverified = alarms.find(a => a.enabled && !a.verified);
      if (unverified) {
        setActiveNotification(unverified);
        setTimeout(() => setActiveNotification(null), 10000);
      }
    };

    return (
      <div className={`${t.bg} pb-4 min-h-full overflow-hidden`} style={s.bg}>
        <div className="bg-gradient-to-r from-blue-500 to-purple-600 text-white p-6 pt-12 shadow-lg">
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-2xl font-bold">{L.dashboard}</h2>
            <button
              onClick={() => setCurrentScreen('home')}
              className="p-2 hover:bg-white/20 rounded-lg transition-all"
            >
              <X size={24} />
            </button>
          </div>
          <p className="text-blue-100">{language === 'ko' ? '주간 통계 및 성과' : language === 'en' ? 'Weekly statistics and achievements' : '周统计和成就'}</p>
        </div>

        <div className="p-4 space-y-4">
          <div className={`${t.card} rounded-xl ${t.shadow} p-4`}>
            <h3 className={`font-bold text-lg mb-4 ${t.text}`}>{L.weeklyBrushing}</h3>
            <div className="flex justify-between gap-2">
              {getWeekHistory().map((day, idx) => {
                const colors = {
                  'completed': 'bg-green-500 text-white',
                  'partial': 'bg-yellow-400 text-gray-800',
                  'missed': `${isDark ? 'bg-gray-700' : 'bg-gray-300'} text-gray-600`,
                  'today': `border-2 border-blue-500 bg-blue-50 text-blue-600`,
                  'future': `${isDark ? 'border-2 border-gray-700' : 'border-2 border-gray-300'} text-gray-400`
                };
                return (
                  <div key={idx} className="flex flex-col items-center flex-1 min-w-0">
                    <div className={`w-9 h-9 rounded-full flex items-center justify-center mb-1 ${colors[day.status]}`} style={day.status === 'today' && isDark ? {borderColor: '#3b82f6', backgroundColor: '#1e3a8a33'} : {}}>
                      {day.status === 'completed' && <Check size={16} />}
                      {day.status === 'partial' && <Clock size={16} />}
                      {day.status === 'missed' && <X size={16} />}
                      {day.status === 'today' && <span className="text-xs font-bold">T</span>}
                      {day.status === 'future' && '○'}
                    </div>
                    <p className={`text-xs font-semibold ${t.textSecondary}`}>{day.day}</p>
                  </div>
                );
              })}
            </div>
          </div>

          <div className={`${t.card} rounded-xl ${t.shadow} p-4 text-center`}>
            <div className="mb-4">
              <p className="text-4xl font-bold text-blue-600">{calculateStreak()}🔥</p>
              <p className={`${t.textSecondary} text-sm mt-2`}>{language === 'ko' ? `${calculateStreak()}${L.consecutiveDays}` : language === 'en' ? `${calculateStreak()} consecutive days` : `${calculateStreak()}${L.consecutiveDays}`}</p>
            </div>
          </div>

          <div className={`${t.card} rounded-xl ${t.shadow} p-4`}>
            <h3 className={`font-bold text-lg mb-4 text-center ${t.text}`}>{L.completionRate}</h3>
            <div className="flex justify-center mb-4">
              <svg width="120" height="120" viewBox="0 0 120 120">
                <circle cx="60" cy="60" r="50" fill="none" stroke={isDark ? '#4b5563' : '#e5e7eb'} strokeWidth="8" />
                <circle
                  cx="60"
                  cy="60"
                  r="50"
                  fill="none"
                  stroke="#3b82f6"
                  strokeWidth="8"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                  strokeLinecap="round"
                  style={{transform: 'rotate(-90deg)', transformOrigin: '60px 60px', transition: 'stroke-dashoffset 0.5s'}}
                />
                <text x="60" y="60" textAnchor="middle" dy="0.3em" fill={isDark ? '#f3f4f6' : '#1f2937'} fontSize="24" fontWeight="bold">
                  {completionRate}%
                </text>
              </svg>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className={`${t.card} rounded-xl ${t.shadow} p-4 text-center`}>
              <p className={`text-2xl font-bold text-blue-500`}>{verifiedCount}</p>
              <p className={`text-xs ${t.textSecondary} mt-2`}>{L.totalVerifications}</p>
            </div>
            <div className={`${t.card} rounded-xl ${t.shadow} p-4 text-center`}>
              <p className={`text-2xl font-bold text-purple-500`}>{(() => {
                const thisWeekStart = new Date();
                thisWeekStart.setDate(thisWeekStart.getDate() - 7);
                const weekPoints = pointsHistory.filter(entry => {
                  const entryDate = new Date(entry.date);
                  return entryDate >= thisWeekStart;
                }).reduce((sum, entry) => sum + entry.points, 0);
                return weekPoints;
              })()}</p>
              <p className={`text-xs ${t.textSecondary} mt-2`}>{L.pointsEarned}</p>
            </div>
            <div className={`${t.card} rounded-xl ${t.shadow} p-4 text-center`}>
              <p className={`text-2xl font-bold text-green-500`}>{(() => {
                if (surveyData.brushingDuration === 'under1') return '< 1m';
                if (surveyData.brushingDuration === '1-2') return '1-2m';
                if (surveyData.brushingDuration === '2-3') return '2-3m';
                if (surveyData.brushingDuration === 'over3') return '3m+';
                return '2m';
              })()}</p>
              <p className={`text-xs ${t.textSecondary} mt-2`}>{L.avgBrushingTime}</p>
            </div>
            <div className={`${t.card} rounded-xl ${t.shadow} p-4 text-center`}>
              <p className={`text-2xl font-bold text-orange-500`}>{bestStreak}</p>
              <p className={`text-xs ${t.textSecondary} mt-2`}>{L.bestStreak}</p>
            </div>
          </div>

          <div className={`${t.card} rounded-xl ${t.shadow} p-4`}>
            <h3 className={`font-bold text-lg mb-4 ${t.text}`}>{L.achievements}</h3>
            <div className="grid grid-cols-2 gap-3">
              <div className={achievements.sevenDayStreak ? "bg-gradient-to-br from-yellow-400 to-yellow-500 rounded-lg p-4 text-center text-white" : `${isDark ? 'bg-gray-700' : 'bg-gray-300'} rounded-lg p-4 text-center ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                <div className={`text-2xl mb-1 ${!achievements.sevenDayStreak && 'opacity-50'}`}>🏆</div>
                <p className={`text-xs font-semibold ${!achievements.sevenDayStreak && 'opacity-50'}`}>{L.sevenDayStreak}</p>
                {!achievements.sevenDayStreak && <p className="text-xs mt-1 opacity-50">{L.locked}</p>}
              </div>
              <div className={achievements.firstVerification ? "bg-gradient-to-br from-blue-400 to-blue-500 rounded-lg p-4 text-center text-white" : `${isDark ? 'bg-gray-700' : 'bg-gray-300'} rounded-lg p-4 text-center ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                <div className={`text-2xl mb-1 ${!achievements.firstVerification && 'opacity-50'}`}>⭐</div>
                <p className={`text-xs font-semibold ${!achievements.firstVerification && 'opacity-50'}`}>{L.firstVerification}</p>
                {!achievements.firstVerification && <p className="text-xs mt-1 opacity-50">{L.locked}</p>}
              </div>
              <div className={achievements.surveyComplete ? "bg-gradient-to-br from-purple-400 to-purple-500 rounded-lg p-4 text-center text-white" : `${isDark ? 'bg-gray-700' : 'bg-gray-300'} rounded-lg p-4 text-center ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                <div className={`text-2xl mb-1 ${!achievements.surveyComplete && 'opacity-50'}`}>📋</div>
                <p className={`text-xs font-semibold ${!achievements.surveyComplete && 'opacity-50'}`}>{L.surveyComplete}</p>
                {!achievements.surveyComplete && <p className="text-xs mt-1 opacity-50">{L.locked}</p>}
              </div>
              <div className={achievements.thirtyDayGoal ? "bg-gradient-to-br from-red-400 to-red-500 rounded-lg p-4 text-center text-white" : `${isDark ? 'bg-gray-700' : 'bg-gray-300'} rounded-lg p-4 text-center ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                <div className={`text-2xl mb-1 ${!achievements.thirtyDayGoal && 'opacity-50'}`}>🎯</div>
                <p className={`text-xs font-semibold ${!achievements.thirtyDayGoal && 'opacity-50'}`}>{L.thirtyDayGoal}</p>
                {!achievements.thirtyDayGoal && <p className="text-xs mt-1 opacity-50">{L.locked}</p>}
              </div>
            </div>
          </div>

        </div>
      </div>
    );
  };

  const renderAlarms = () => (
    <div className={`${t.bg} pb-4 min-h-full overflow-hidden`} style={s.bg}>
      <div className="bg-gradient-to-r from-blue-500 to-purple-600 text-white p-6 pt-12 shadow-lg">
        <h2 className="text-2xl font-bold">{language === 'ko' ? 'AI 양치 알람' : language === 'en' ? 'AI Brushing Alarms' : 'AI刷牙提醒'}</h2>
        <p className="text-blue-100 mt-1">{surveyCompleted ? (language === 'ko' ? '사진 인증으로 양치 습관 관리' : language === 'en' ? 'Manage brushing habits with photo verification' : '通过照片验证管理刷牙习惯') : (language === 'ko' ? '설문을 먼저 완료해주세요' : language === 'en' ? 'Please complete the survey first' : '请先完成问卷')}</p>
      </div>

      <div className="p-4 space-y-4">
        {!surveyCompleted ? (
          <div className={`${t.card} rounded-xl ${t.shadow} p-8 text-center`}>
            <div className="text-5xl mb-4">📋</div>
            <h4 className={`font-bold text-lg ${t.text} mb-2`}>{language === 'ko' ? '설문을 완료해주세요' : language === 'en' ? 'Please complete the survey' : '请完成问卷'}</h4>
            <p className={`${t.textSecondary} text-sm mb-4`}>{language === 'ko' ? '치아 건강 설문을 완료하면 AI가 맞춤 양치 알람을 설정해드립니다.' : language === 'en' ? 'Complete the dental health survey to get personalized AI-powered brushing reminders.' : '完成牙齿健康问卷后，AI将为您设置定制化的刷牙提醒。'}</p>
            <button
              onClick={() => setCurrentScreen('survey')}
              className="bg-gradient-to-r from-blue-500 to-purple-600 text-white px-6 py-3 rounded-xl font-semibold hover:shadow-lg transition-all"
            >
              {language === 'ko' ? '설문 시작하기' : language === 'en' ? 'Start Survey' : '开始问卷'}
            </button>
          </div>
        ) : (
          <>
            {[...alarms].sort((a, b) => a.time.localeCompare(b.time)).map(alarm => (
              <div key={alarm.id} className={`${t.card} rounded-xl ${t.shadow} p-4 ${!alarm.enabled ? 'opacity-60' : ''}`}>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-3 flex-1">
                    <Bell className={alarm.enabled ? 'text-blue-500' : `${isDark ? 'text-gray-500' : 'text-gray-400'}`} size={24} />
                    <div className="flex-1">
                      {editingAlarmId === alarm.id ? (
                        <div className="flex items-center gap-2">
                          <input
                            type="time"
                            value={alarm.time}
                            onChange={(e) => {
                              const newTime = e.target.value;
                              setAlarms(prev => prev.map(a =>
                                a.id === alarm.id ? {...a, time: newTime} : a
                              ));
                            }}
                            className={`p-2 border rounded-lg text-lg font-bold focus:ring-2 focus:ring-blue-500 ${t.input}`}
                          />
                          <button
                            onClick={() => setEditingAlarmId(null)}
                            className="bg-blue-500 text-white px-3 py-2 rounded-lg text-sm hover:bg-blue-600 transition-all"
                          >
                            {language === 'ko' ? '완료' : language === 'en' ? 'Done' : '完成'}
                          </button>
                        </div>
                      ) : (
                        <div
                          onClick={() => setEditingAlarmId(alarm.id)}
                          className={`cursor-pointer ${isDark ? 'hover:bg-gray-700' : 'hover:bg-gray-50'} rounded-lg p-1 -m-1 transition-all`}
                        >
                          <p className={`font-bold text-lg ${t.text}`}>{alarm.time}</p>
                          <p className={`text-sm ${t.textSecondary}`}>{alarm.label}</p>
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setAlarms(prev => prev.map(a =>
                          a.id === alarm.id ? {...a, enabled: !a.enabled} : a
                        ));
                      }}
                      className={`relative inline-flex items-center w-12 h-6 rounded-full transition-colors duration-300 ${alarm.enabled ? 'bg-green-500' : `${isDark ? 'bg-gray-600' : 'bg-gray-300'}`}`}
                    >
                      <span
                        className={`inline-block w-5 h-5 bg-white rounded-full shadow-md transform transition-transform duration-300 ${alarm.enabled ? 'translate-x-6' : 'translate-x-0.5'}`}
                      />
                    </button>
                    <button
                      onClick={() => handleDeleteAlarm(alarm)}
                      className={`p-1 ${isDark ? 'text-gray-500 hover:text-red-400' : 'text-gray-400 hover:text-red-500'} transition-all`}
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>

                {alarm.isRecommended && (
                  <div className="flex items-center gap-1 text-xs text-blue-600 bg-blue-50 px-2 py-1 rounded-full w-fit mb-2">
                    <Star size={10} className="fill-blue-500" />
                    <span>{language === 'ko' ? 'AI 추천' : language === 'en' ? 'AI Recommended' : 'AI推荐'}</span>
                    {alarm.reason && <span className="text-blue-400">· {alarm.reason}</span>}
                  </div>
                )}

                {alarm.verified ? (
                  <div className="flex items-center gap-2 text-green-600 bg-green-50 p-2 rounded-lg">
                    <Check size={16} />
                    <span className="text-sm font-medium">{language === 'ko' ? '오늘 인증 완료 ✓' : language === 'en' ? 'Verified Today ✓' : '今天已验证 ✓'}</span>
                  </div>
                ) : alarm.enabled ? (
                  <button
                    onClick={() => {
                      setVerifyingAlarmId(alarm.id);
                      setPhotoVerificationStep('prompt');
                      setShowPhotoModal(true);
                    }}
                    className="w-full bg-blue-50 text-blue-600 py-2 rounded-lg text-sm hover:bg-blue-100 transition-all flex items-center justify-center gap-2"
                  >
                    <Camera size={16} />
                    {language === 'ko' ? '사진 인증하기' : language === 'en' ? 'Verify Photo' : '验证照片'}
                  </button>
                ) : null}

                {/* Sub-items */}
                {alarm.subItems && alarm.subItems.length > 0 && (
                  <div className="mt-4 space-y-2 pl-4 border-l-2 border-blue-300">
                    {alarm.subItems.map(subItem => (
                      <div key={subItem.id} className="flex items-center gap-3">
                        <button
                          onClick={() => {
                            const isCompleting = !subItem.completed;
                            setAlarms(prev => prev.map(a =>
                              a.id === alarm.id
                                ? {
                                    ...a,
                                    subItems: a.subItems.map(si =>
                                      si.id === subItem.id ? {...si, completed: !si.completed} : si
                                    )
                                  }
                                : a
                            ));
                            // Log sub-item completion in brushing log
                            if (isCompleting) {
                              const today = new Date().toISOString().split('T')[0];
                              setBrushingLog(prev => {
                                const existing = prev[today] || {
                                  verifications: 0,
                                  totalAlarms: alarms.filter(a => a.enabled).length,
                                  subItemsCompleted: [],
                                  timestamp: new Date().toISOString()
                                };
                                const itemLabel = `${alarm.label}-${subItem.label}`;
                                if (!existing.subItemsCompleted.includes(itemLabel)) {
                                  return {
                                    ...prev,
                                    [today]: {
                                      ...existing,
                                      subItemsCompleted: [...existing.subItemsCompleted, itemLabel],
                                      timestamp: new Date().toISOString()
                                    }
                                  };
                                }
                                return prev;
                              });
                            }
                          }}
                          className={`flex items-center justify-center w-5 h-5 rounded-md border-2 transition-all ${
                            subItem.completed
                              ? 'border-green-500 bg-green-500'
                              : `border-${isDark ? 'gray-500' : 'gray-300'}`
                          }`}
                        >
                          {subItem.completed && <Check size={12} className="text-white" />}
                        </button>
                        <span className={`text-sm ${subItem.completed ? `${t.textSecondary} line-through` : t.text}`}>
                          {subItem.label}
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                {/* Edit time hint */}
                {editingAlarmId !== alarm.id && !alarm.verified && (
                  <p className={`text-xs ${t.textSecondary} mt-2 text-center`}>{language === 'ko' ? '시간을 탭하여 변경할 수 있습니다' : language === 'en' ? 'Tap time to change' : '点击时间进行更改'}</p>
                )}
              </div>
            ))}

            {/* Add new alarm */}
            {showAddAlarm ? (
              <div className={`${t.card} rounded-xl ${t.shadow} p-4`}>
                <h4 className={`font-semibold mb-3 ${t.text}`}>{language === 'ko' ? '새 알람 추가' : language === 'en' ? 'Add New Alarm' : '添加新提醒'}</h4>
                <div className="space-y-3">
                  <div>
                    <label className={`text-sm ${t.textSecondary} mb-1 block`}>{language === 'ko' ? '시간' : language === 'en' ? 'Time' : '时间'}</label>
                    <input
                      type="time"
                      value={newAlarmTime}
                      onChange={(e) => setNewAlarmTime(e.target.value)}
                      className={`w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 ${t.input}`}
                    />
                  </div>
                  <div>
                    <label className={`text-sm ${t.textSecondary} mb-1 block`}>{language === 'ko' ? '라벨' : language === 'en' ? 'Label' : '标签'}</label>
                    <input
                      type="text"
                      value={newAlarmLabel}
                      onChange={(e) => setNewAlarmLabel(e.target.value)}
                      placeholder={language === 'ko' ? '예: 간식 후 양치' : language === 'en' ? 'E.g., Brush after snack' : '例如：零食后刷牙'}
                      className={`w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 ${t.input}`}
                    />
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => { setShowAddAlarm(false); setNewAlarmLabel(''); }}
                      className={`flex-1 ${isDark ? 'bg-gray-700 text-gray-200 hover:bg-gray-600' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'} py-3 rounded-xl transition-all`}
                    >
                      {L.cancel}
                    </button>
                    <button
                      onClick={() => {
                        if (newAlarmTime) {
                          const label = newAlarmLabel || (language === 'ko' ? '양치 알림' : language === 'en' ? 'Brushing Reminder' : '刷牙提醒');
                          const time = newAlarmTime;
                          setAlarms(prev => [...prev, {
                            id: Date.now(),
                            time: time,
                            label: label,
                            verified: false,
                            enabled: true,
                            isRecommended: false,
                            reason: '',
                            subItems: []
                          }]);
                          setShowAddAlarm(false);
                          setNewAlarmTime('12:00');
                          setNewAlarmLabel('');
                        }
                      }}
                      className="flex-1 bg-gradient-to-r from-blue-500 to-purple-600 text-white py-3 rounded-xl hover:shadow-lg transition-all font-semibold"
                    >
                      {language === 'ko' ? '추가하기' : language === 'en' ? 'Add' : '添加'}
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <button
                onClick={() => setShowAddAlarm(true)}
                className="w-full bg-gradient-to-r from-blue-500 to-purple-600 text-white font-semibold py-4 rounded-xl hover:shadow-lg transition-all flex items-center justify-center gap-2"
              >
                <Plus size={20} />
                {language === 'ko' ? '새 알람 추가' : language === 'en' ? 'Add New Alarm' : '添加新提醒'}
              </button>
            )}

            <div className={`${isDark ? 'bg-gray-800 border-gray-700' : 'bg-blue-50 border-blue-200'} border rounded-xl p-4`}>
              <h4 className={`font-semibold ${isDark ? 'text-gray-100' : 'text-blue-900'} mb-2`}>📸 {language === 'ko' ? '사진 인증 작동 방식' : language === 'en' ? 'Photo Verification Process' : '照片验证过程'}</h4>
              <ul className={`text-sm ${isDark ? 'text-gray-300' : 'text-blue-800'} space-y-1`}>
                <li>• {language === 'ko' ? '알람 시간에 칫솔 사진을 찍어주세요' : language === 'en' ? 'Take a toothbrush photo at alarm time' : '在闹钟时间拍摄牙刷照片'}</li>
                <li>• {language === 'ko' ? 'AI가 칫솔이 젖었는지 자동 분석합니다' : language === 'en' ? 'AI automatically analyzes if toothbrush is wet' : 'AI自动分析牙刷是否湿润'}</li>
                <li>• {language === 'ko' ? '인증 성공 후에만 알람이 완료 처리됩니다' : language === 'en' ? 'Alarm completes only after verification success' : '只有验证成功后警报才会完成'}</li>
                <li>• {language === 'ko' ? '시간을 탭하면 직접 변경할 수 있어요' : language === 'en' ? 'Tap time to change directly' : '点击时间可以直接更改'}</li>
              </ul>
            </div>
          </>
        )}
      </div>

      {/* Delete warning modal for recommended alarms */}
      {showDeleteWarning && (
        <div className="absolute inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className={`${t.modalBg} rounded-2xl p-4 w-full max-h-[90%] overflow-y-auto`}>
            <div className="text-center mb-4">
              <div className="text-4xl mb-3">⚠️</div>
              <h3 className={`text-lg font-bold ${t.text} mb-2`}>{language === 'ko' ? 'AI 추천 알람 삭제' : language === 'en' ? 'Delete AI Recommended Alarm' : '删除AI推荐提醒'}</h3>
              <p className={`text-sm ${t.textSecondary}`}>
                {language === 'ko' ? '이 알람은 설문 결과를 바탕으로 AI가 추천한 알람입니다. 삭제하면 치아 건강 관리에 영향을 줄 수 있습니다.' : language === 'en' ? 'This alarm was recommended by AI based on survey results. Deleting may affect your dental health management.' : '该提醒是AI根据问卷结果推荐的。删除可能会影响您的牙齿健康管理。'}
              </p>
              <p className={`text-sm ${t.textMuted} mt-2`}>
                {alarms.find(a => a.id === showDeleteWarning)?.reason}
              </p>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => setShowDeleteWarning(null)}
                className="flex-1 bg-blue-500 text-white py-3 rounded-xl hover:bg-blue-600 transition-all font-semibold"
              >
                {language === 'ko' ? '유지하기' : language === 'en' ? 'Keep' : '保留'}
              </button>
              <button
                onClick={() => confirmDeleteAlarm(showDeleteWarning)}
                className={`flex-1 ${isDark ? 'bg-gray-700 text-gray-200 hover:bg-gray-600' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'} py-3 rounded-xl transition-all`}
              >
                {language === 'ko' ? '삭제하기' : language === 'en' ? 'Delete' : '删除'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  const renderAppointments = () => {
    if (bookingStep === 'list') {
      return (
        <div className={`${t.bg} pb-4 min-h-full overflow-hidden`} style={s.bg}>
          <div className="bg-gradient-to-r from-blue-500 to-purple-600 text-white p-6 pt-12 shadow-lg">
            <h2 className="text-2xl font-bold">{L.appointments}</h2>
            <p className="text-blue-100 mt-1">{language === 'ko' ? '치과 예약 및 관리' : language === 'en' ? 'Dental appointments' : '牙科预约'}</p>
          </div>

          <div className="p-4 space-y-4">
            <h3 className={`font-bold text-lg ${t.text}`}>{language === 'ko' ? '예정된 예약' : language === 'en' ? 'Scheduled Appointments' : '安排的预约'}</h3>

            {appointments.length === 0 ? (
              <div className={`${t.card} rounded-xl ${t.shadow} p-8 text-center`}>
                <div className="text-5xl mb-4">📅</div>
                <h4 className={`font-bold text-lg ${t.text} mb-2`}>{language === 'ko' ? '예약이 없습니다' : language === 'en' ? 'No Appointments' : '没有预约'}</h4>
                <p className={`${t.textSecondary} text-sm mb-1`}>{language === 'ko' ? '아직 예정된 치과 예약이 없어요.' : language === 'en' ? 'No scheduled dental appointments yet.' : '还没有安排牙科预约。'}</p>
                <p className={`${t.textSecondary} text-sm`}>{language === 'ko' ? '아래 버튼으로 새 예약을 만들어보세요!' : language === 'en' ? 'Create a new appointment using the button below!' : '使用下面的按钮创建新预约！'}</p>
              </div>
            ) : (
              appointments.map(apt => (
                <div key={apt.id} className={`${t.card} rounded-xl ${t.shadow} p-4`}>
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <p className={`font-bold text-lg ${t.text}`}>{apt.clinic}</p>
                      <p className={`text-sm ${t.textSecondary}`}>{apt.type}</p>
                    </div>
                    <div className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-xs font-semibold">
                      {language === 'ko' ? '예정' : language === 'en' ? 'Scheduled' : '安排'}
                    </div>
                  </div>
                  <div className={`flex items-center gap-4 text-sm ${t.textSecondary} mb-2`}>
                    <div className="flex items-center gap-1">
                      <Calendar size={16} />
                      <span>{apt.date}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Clock size={16} />
                      <span>{apt.time}</span>
                    </div>
                  </div>
                  {apt.teeth && apt.teeth.length > 0 && (
                    <div className="mb-2">
                      <p className={`text-xs ${t.textMuted} mb-1`}>{language === 'ko' ? '치아:' : language === 'en' ? 'Teeth:' : '牙齿：'}</p>
                      <div className="flex flex-wrap gap-1">
                        {apt.teeth.map(t => (
                          <span key={t} className={`${isDark ? 'bg-gray-700 text-blue-400' : 'bg-blue-50 text-blue-600'} px-2 py-0.5 rounded text-xs font-medium`}>#{t}</span>
                        ))}
                      </div>
                    </div>
                  )}
                  {apt.symptoms && Object.keys(apt.symptoms).length > 0 && (
                    <div className="mb-3">
                      <p className={`text-xs ${t.textMuted} mb-1`}>{language === 'ko' ? '증상:' : language === 'en' ? 'Symptoms:' : '症状：'}</p>
                      <div className="flex flex-wrap gap-1">
                        {Object.entries(apt.symptoms).map(([tooth, symptom]) => (
                          <span key={tooth} className={`${isDark ? 'bg-gray-700 text-purple-400' : 'bg-purple-50 text-purple-600'} px-2 py-0.5 rounded text-xs`}>#{tooth}: {symptom}</span>
                        ))}
                      </div>
                    </div>
                  )}
                  {apt.aiSummary && (
                    <div className={`${isDark ? 'bg-gray-700 border-gray-600' : 'bg-green-50 border-green-200'} border rounded-lg p-3 mb-3`}>
                      <p className={`text-xs ${isDark ? 'text-gray-200' : 'text-green-700'} font-semibold mb-1 flex items-center gap-1`}>
                        <span>🤖</span> {language === 'ko' ? 'AI 추천' : language === 'en' ? 'AI Recommended' : 'AI推荐'}
                      </p>
                      <p className={`text-xs ${isDark ? 'text-gray-300' : 'text-green-800'} whitespace-pre-line`}>{apt.aiSummary}</p>
                    </div>
                  )}
                  {apt.calendarSynced !== undefined && (
                    <div className={`flex items-center gap-1 text-xs mb-3 ${apt.calendarSynced ? 'text-green-600' : `${isDark ? 'text-gray-500' : 'text-gray-400'}`}`}>
                      <Calendar size={12} />
                      <span>{apt.calendarSynced ? (language === 'ko' ? 'Google 캘린더 동기화됨' : language === 'en' ? 'Google Calendar Synced' : 'Google日历已同步') : (language === 'ko' ? 'Google 캘린더 연동 예정' : language === 'en' ? 'Google Calendar sync pending' : 'Google日历同步待定')}</span>
                    </div>
                  )}
                  <div className="flex gap-2">
                    <button className="flex-1 bg-blue-500 text-white py-2 rounded-lg hover:bg-blue-600 transition-all text-sm">
                      {language === 'ko' ? '상세보기' : language === 'en' ? 'Details' : '详情'}
                    </button>
                    <button
                      onClick={() => setAppointments(appointments.filter(a => a.id !== apt.id))}
                      className={`px-4 border rounded-lg transition-all ${isDark ? 'border-red-400/50 text-red-400 hover:bg-red-500/10' : 'border-red-300 text-red-600 hover:bg-red-50'}`}
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>
              ))
            )}

            <button
              onClick={() => setBookingStep('location')}
              className="w-full bg-gradient-to-r from-blue-500 to-purple-600 text-white font-semibold py-4 rounded-xl hover:shadow-lg transition-all flex items-center justify-center gap-2"
            >
              <Plus size={20} />
              {language === 'ko' ? '새 예약하기' : language === 'en' ? 'New Appointment' : '新预约'}
            </button>
          </div>
        </div>
      );
    }
    
    if (bookingStep === 'location') {
      return (
        <div className={`${t.bg} pb-4 min-h-full overflow-hidden`} style={s.bg}>
          <div className="bg-gradient-to-r from-blue-500 to-purple-600 text-white p-6 pt-12 shadow-lg">
            <button
              onClick={() => setBookingStep('list')}
              className="flex items-center gap-2 mb-4 hover:bg-white/20 rounded-lg px-3 py-2 transition-all"
            >
              <ChevronRight size={20} className="rotate-180" />
              {language === 'ko' ? '뒤로가기' : language === 'en' ? 'Back' : '返回'}
            </button>
            <h2 className="text-2xl font-bold">{language === 'ko' ? '치과 선택' : language === 'en' ? 'Select Clinic' : '选择诊所'}</h2>
            <p className="text-blue-100 mt-1">{language === 'ko' ? '원하시는 치과를 선택해주세요' : language === 'en' ? 'Please select a dental clinic' : '请选择牙科诊所'}</p>
          </div>

          <div className="p-4 space-y-4">
            <div className={`${t.card} rounded-xl ${t.shadow} p-4`}>
              <label className={`text-sm ${t.textSecondary} mb-2 block`}>{language === 'ko' ? '현재 위치' : language === 'en' ? 'Current Location' : '当前位置'}</label>
              <input
                type="text"
                value={userAddress}
                onChange={(e) => setUserAddress(e.target.value)}
                className={`w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 ${t.input}`}
              />
            </div>

            <div>
              <h3 className={`font-bold text-lg mb-3 flex items-center gap-2 ${t.text}`}>
                📍 {language === 'ko' ? '내 주변 치과' : language === 'en' ? 'Nearby Clinics' : '附近牙科'}
              </h3>
              <div className="space-y-3">
                {nearbyClinics.map(clinic => (
                  <div
                    key={clinic.id}
                    onClick={() => {
                      setSelectedClinic(clinic);
                      setBookingStep('tooth-select');
                    }}
                    className={`${t.card} rounded-xl ${t.shadow} p-4 hover:shadow-lg transition-all cursor-pointer relative`}
                  >
                    {clinic.isAd && (
                      <div className="absolute top-2 right-2 bg-yellow-400 text-yellow-900 px-2 py-1 rounded text-xs font-bold">
                        {language === 'ko' ? '광고' : language === 'en' ? 'Ad' : '广告'}
                      </div>
                    )}
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <h4 className={`font-bold text-lg ${t.text}`}>{clinic.name}</h4>
                        <p className={`text-sm ${t.textSecondary}`}>{clinic.address}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-blue-600 font-semibold text-sm">{clinic.distance}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 text-sm">
                      <div className="flex items-center gap-1">
                        <Star className="text-yellow-400 fill-yellow-400" size={14} />
                        <span className={`font-semibold ${t.text}`}>{clinic.rating}</span>
                      </div>
                      <span className={t.textSecondary}>{language === 'ko' ? '리뷰' : language === 'en' ? 'reviews' : '评价'} {clinic.reviews.toLocaleString()}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h3 className={`font-bold text-lg mb-3 flex items-center gap-2 ${t.text}`}>
                🇰🇷 {language === 'ko' ? '전국 추천 치과' : language === 'en' ? 'Nationwide Recommended' : '全国推荐牙科'}
              </h3>
              <div className="space-y-3">
                {nationalClinics.map(clinic => (
                  <div
                    key={clinic.id}
                    onClick={() => {
                      setSelectedClinic(clinic);
                      setBookingStep('tooth-select');
                    }}
                    className={`${t.card} rounded-xl ${t.shadow} p-4 hover:shadow-lg transition-all cursor-pointer relative`}
                  >
                    {clinic.isAd && (
                      <div className="absolute top-2 right-2 bg-yellow-400 text-yellow-900 px-2 py-1 rounded text-xs font-bold">
                        {language === 'ko' ? '광고' : language === 'en' ? 'Ad' : '广告'}
                      </div>
                    )}
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <h4 className={`font-bold text-lg ${t.text}`}>{clinic.name}</h4>
                        <p className={`text-sm ${t.textSecondary}`}>{clinic.location}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 text-sm">
                      <div className="flex items-center gap-1">
                        <Star className="text-yellow-400 fill-yellow-400" size={14} />
                        <span className={`font-semibold ${t.text}`}>{clinic.rating}</span>
                      </div>
                      <span className={t.textSecondary}>{language === 'ko' ? '리뷰' : language === 'en' ? 'reviews' : '评价'} {clinic.reviews.toLocaleString()}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      );
    }
    
    if (bookingStep === 'tooth-select') {
      return (
        <div className={`${t.bg} pb-4 min-h-full overflow-hidden`} style={s.bg}>
          <div className="bg-gradient-to-r from-blue-500 to-purple-600 text-white p-6 pt-12 shadow-lg">
            <button
              onClick={() => setBookingStep('location')}
              className="flex items-center gap-2 mb-4 hover:bg-white/20 rounded-lg px-3 py-2 transition-all"
            >
              <ChevronRight size={20} className="rotate-180" />
              {language === 'ko' ? '뒤로가기' : language === 'en' ? 'Back' : '返回'}
            </button>
            <h2 className="text-2xl font-bold">{language === 'ko' ? '아픈 치아 선택' : language === 'en' ? 'Select Affected Teeth' : '选择疼痛牙齿'}</h2>
            <p className="text-blue-100 mt-1">{language === 'ko' ? '어느 치아가 불편하신가요?' : language === 'en' ? 'Which teeth are bothering you?' : '哪颗牙齿不舒服？'}</p>
          </div>

          <div className="p-4">
            <div className={`${isDark ? 'bg-gray-800 border-gray-700' : 'bg-blue-50 border-blue-200'} border rounded-xl p-4 mb-6`}>
              <p className={`text-sm ${isDark ? 'text-gray-300' : 'text-blue-800'}`}>
                💡 <strong>Tip:</strong> {language === 'ko' ? '아픈 치아를 클릭하면 파란색으로 표시됩니다' : language === 'en' ? 'Click affected teeth to highlight them in blue' : '点击疼痛牙齿以蓝色高亮显示'}
              </p>
            </div>

            <div className={`${t.card} rounded-xl shadow-lg p-6 mb-6`}>
              <div className="text-center mb-4">
                <p className={`font-semibold ${t.text} mb-2`}>{language === 'ko' ? '위쪽 치아 (상악)' : language === 'en' ? 'Upper Teeth' : '上排牙齿'}</p>
                <div className="flex justify-center mb-1">
                  <span className={`text-xs ${t.textSecondary} mr-2`}>← {language === 'ko' ? '왼쪽' : language === 'en' ? 'Left' : '左边'}</span>
                  <span className={`text-xs ${t.textSecondary}`}>{language === 'ko' ? '오른쪽' : language === 'en' ? 'Right' : '右边'} →</span>
                </div>
              </div>
              
              <div className="flex justify-center gap-1 mb-8">
                {[18, 17, 16, 15, 14, 13, 12, 11, 21, 22, 23, 24, 25, 26, 27, 28].map(tooth => (
                  <button
                    key={tooth}
                    onClick={() => {
                      if (selectedTeeth.includes(tooth)) {
                        setSelectedTeeth(selectedTeeth.filter(t => t !== tooth));
                      } else {
                        setSelectedTeeth([...selectedTeeth, tooth]);
                      }
                    }}
                    className={`w-6 h-10 rounded-t-lg border-2 transition-all hover:scale-110 ${
                      selectedTeeth.includes(tooth)
                        ? 'bg-blue-500 border-blue-600 text-white'
                        : `${isDark ? 'bg-gray-700 border-gray-600 hover:bg-gray-600' : 'bg-white border-gray-300 hover:bg-gray-100'}`
                    }`}
                    title={`${language === 'ko' ? '치아' : language === 'en' ? 'Tooth' : '牙齿'} ${tooth}`}
                  >
                    <span className="text-xs font-semibold">{tooth}</span>
                  </button>
                ))}
              </div>

              <div className="flex justify-center gap-1 mb-4">
                {[48, 47, 46, 45, 44, 43, 42, 41, 31, 32, 33, 34, 35, 36, 37, 38].map(tooth => (
                  <button
                    key={tooth}
                    onClick={() => {
                      if (selectedTeeth.includes(tooth)) {
                        setSelectedTeeth(selectedTeeth.filter(t => t !== tooth));
                      } else {
                        setSelectedTeeth([...selectedTeeth, tooth]);
                      }
                    }}
                    className={`w-6 h-10 rounded-b-lg border-2 transition-all hover:scale-110 ${
                      selectedTeeth.includes(tooth)
                        ? 'bg-blue-500 border-blue-600 text-white'
                        : `${isDark ? 'bg-gray-700 border-gray-600 hover:bg-gray-600' : 'bg-white border-gray-300 hover:bg-gray-100'}`
                    }`}
                    title={`${language === 'ko' ? '치아' : language === 'en' ? 'Tooth' : '牙齿'} ${tooth}`}
                  >
                    <span className="text-xs font-semibold">{tooth}</span>
                  </button>
                ))}
              </div>
              
              <div className="text-center">
                <p className={`font-semibold ${t.text} mb-2`}>{language === 'ko' ? '아래쪽 치아 (하악)' : language === 'en' ? 'Lower Teeth' : '下排牙齿'}</p>
                <div className="flex justify-center">
                  <span className={`text-xs ${t.textSecondary} mr-2`}>← {language === 'ko' ? '왼쪽' : language === 'en' ? 'Left' : '左边'}</span>
                  <span className={`text-xs ${t.textSecondary}`}>{language === 'ko' ? '오른쪽' : language === 'en' ? 'Right' : '右边'} →</span>
                </div>
              </div>
            </div>

            {selectedTeeth.length > 0 && (
              <div className={`${t.card} rounded-xl ${t.shadow} p-4 mb-6`}>
                <h4 className={`font-semibold mb-2 ${t.text}`}>{language === 'ko' ? '선택된 치아:' : language === 'en' ? 'Selected Teeth:' : '已选牙齿：'}</h4>
                <div className="flex flex-wrap gap-2">
                  {selectedTeeth.map(tooth => (
                    <span key={tooth} className={`${isDark ? 'bg-gray-700 text-blue-400' : 'bg-blue-100 text-blue-700'} px-3 py-1 rounded-full text-sm font-semibold`}>
                      #{tooth}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <button
              onClick={() => {
                if (selectedTeeth.length > 0) {
                  setBookingStep('symptoms');
                }
              }}
              disabled={selectedTeeth.length === 0}
              className={`w-full font-semibold py-4 rounded-xl transition-all ${
                selectedTeeth.length > 0
                  ? 'bg-gradient-to-r from-blue-500 to-purple-600 text-white hover:shadow-lg'
                  : 'bg-gray-300 text-gray-500 cursor-not-allowed'
              }`}
            >
              {language === 'ko' ? '다음 단계' : language === 'en' ? 'Next Step' : '下一步'}
            </button>
          </div>
        </div>
      );
    }
    
    if (bookingStep === 'symptoms') {
      return (
        <div className={`${t.bg} pb-4 min-h-full overflow-hidden`} style={s.bg}>
          <div className="bg-gradient-to-r from-blue-500 to-purple-600 text-white p-6 pt-12 shadow-lg">
            <button
              onClick={() => setBookingStep('tooth-select')}
              className="flex items-center gap-2 mb-4 hover:bg-white/20 rounded-lg px-3 py-2 transition-all"
            >
              <ChevronRight size={20} className="rotate-180" />
              {language === 'ko' ? '뒤로가기' : language === 'en' ? 'Back' : '返回'}
            </button>
            <h2 className="text-2xl font-bold">{language === 'ko' ? '증상 선택' : language === 'en' ? 'Select Symptoms' : '选择症状'}</h2>
            <p className="text-blue-100 mt-1">{language === 'ko' ? '어떤 증상이 있으신가요?' : language === 'en' ? 'What symptoms do you have?' : '您有哪些症状？'}</p>
          </div>

          <div className="p-4 space-y-4">
            {selectedTeeth.map(tooth => (
              <div key={tooth} className={`${t.card} rounded-xl ${t.shadow} p-4`}>
                <h3 className={`font-bold text-lg mb-4 flex items-center gap-2 ${t.text}`}>
                  <span className="bg-blue-500 text-white w-8 h-8 rounded-full flex items-center justify-center text-sm">
                    {tooth}
                  </span>
                  {language === 'ko' ? `치아 #${tooth}의 증상` : language === 'en' ? `Symptoms for Tooth #${tooth}` : `牙齿#${tooth}的症状`}
                </h3>

                <div className="grid grid-cols-2 gap-3">
                  {symptoms.map(symptom => (
                    <button
                      key={symptom}
                      onClick={() => {
                        setToothSymptoms({
                          ...toothSymptoms,
                          [tooth]: symptom
                        });
                      }}
                      className={`p-3 rounded-lg border-2 text-sm transition-all ${
                        toothSymptoms[tooth] === symptom
                          ? 'border-blue-500 bg-blue-50 text-blue-700 font-semibold'
                          : `${isDark ? 'border-gray-600 hover:border-gray-500' : 'border-gray-300 hover:border-gray-400'}`
                      }`}
                    >
                      {symptom}
                    </button>
                  ))}
                </div>
              </div>
            ))}

            <button
              onClick={() => {
                if (Object.keys(toothSymptoms).length === selectedTeeth.length) {
                  setBookingStep('summary');
                }
              }}
              disabled={Object.keys(toothSymptoms).length !== selectedTeeth.length}
              className={`w-full font-semibold py-4 rounded-xl transition-all ${
                Object.keys(toothSymptoms).length === selectedTeeth.length
                  ? 'bg-gradient-to-r from-blue-500 to-purple-600 text-white hover:shadow-lg'
                  : 'bg-gray-300 text-gray-500 cursor-not-allowed'
              }`}
            >
              {language === 'ko' ? 'AI 분석 결과 보기' : language === 'en' ? 'View AI Analysis' : '查看AI分析结果'}
            </button>
          </div>
        </div>
      );
    }
    
    if (bookingStep === 'summary') {
      const generateAIRequest = () => {
        const greeting = language === 'ko' ? `안녕하세요, ${selectedClinic?.name}님.\n\n` : language === 'en' ? `Hello, Dr. ${selectedClinic?.name}.\n\n` : `您好，${selectedClinic?.name}医生。\n\n`;
        const patientInfo = language === 'ko' ? `환자 정보:\n` : language === 'en' ? `Patient Information:\n` : `患者信息：\n`;
        const nameLabel = language === 'ko' ? `- 이름: ` : language === 'en' ? `- Name: ` : `- 姓名：`;
        const addressLabel = language === 'ko' ? `- 주소: ` : language === 'en' ? `- Address: ` : `- 地址：`;
        const analysisTitle = language === 'ko' ? `증상 분석 (AI 생성):\n\n` : language === 'en' ? `Symptom Analysis (AI Generated):\n\n` : `症状分析（AI生成）：\n\n`;
        const toothLabel = language === 'ko' ? `📍 치아 #` : language === 'en' ? `📍 Tooth #` : `📍 牙齿#`;
        const symptomLabel = language === 'ko' ? `   증상: ` : language === 'en' ? `   Symptom: ` : `   症状：`;
        const aiRecLabel = language === 'ko' ? `   AI 추천: ` : language === 'en' ? `   AI Recommendation: ` : `   AI推荐：`;

        let request = greeting;
        request += patientInfo;
        request += nameLabel + userName + `\n`;
        request += addressLabel + userAddress + `\n\n`;
        request += analysisTitle;

        selectedTeeth.forEach(tooth => {
          const symptom = toothSymptoms[tooth];
          request += toothLabel + tooth + `:\n`;
          request += symptomLabel + symptom + `\n`;

          let recommendation = '';
          if (language === 'ko') {
            if (symptom.includes('통증')) {
              recommendation = `신경치료 또는 충치치료 검토 필요`;
            } else if (symptom.includes('시린')) {
              recommendation = `민감성 치아 치료 또는 불소 도포 권장`;
            } else if (symptom.includes('잇몸')) {
              recommendation = `치주 치료 및 스케일링 검토`;
            } else if (symptom.includes('충치')) {
              recommendation = `충치 치료 (레진 또는 인레이) 필요`;
            } else if (symptom.includes('깨졌')) {
              recommendation = `보철 치료 또는 크라운 검토`;
            } else if (symptom.includes('치석')) {
              recommendation = `스케일링 및 정기 검진`;
            } else {
              recommendation = `정밀 검진 권장`;
            }
          } else if (language === 'en') {
            if (symptom.includes('Pain')) {
              recommendation = `Root canal or cavity treatment review needed`;
            } else if (symptom.includes('Sensitivity')) {
              recommendation = `Sensitive tooth treatment or fluoride application recommended`;
            } else if (symptom.includes('Gum')) {
              recommendation = `Periodontal treatment and scaling review`;
            } else if (symptom.includes('cavity')) {
              recommendation = `Cavity treatment (resin or inlay) needed`;
            } else if (symptom.includes('Broken')) {
              recommendation = `Prosthetic treatment or crown review`;
            } else if (symptom.includes('Tartar')) {
              recommendation = `Scaling and regular checkup`;
            } else {
              recommendation = `Detailed examination recommended`;
            }
          } else {
            if (symptom.includes('疼痛')) {
              recommendation = `需要检查根管治疗或补牙`;
            } else if (symptom.includes('敏感')) {
              recommendation = `推荐敏感牙齿治疗或涂氟`;
            } else if (symptom.includes('牙龈')) {
              recommendation = `牙周治疗和洁牙检查`;
            } else if (symptom.includes('蛀牙')) {
              recommendation = `需要补牙（树脂或嵌体）`;
            } else if (symptom.includes('破损')) {
              recommendation = `假体治疗或牙冠检查`;
            } else if (symptom.includes('洗牙')) {
              recommendation = `洁牙及定期检查`;
            } else {
              recommendation = `推荐精密检查`;
            }
          }

          request += aiRecLabel + recommendation + `\n\n`;
        });

        const closing = language === 'ko' ? `\n빠른 진료 예약 부탁드립니다.\n감사합니다.` : language === 'en' ? `\nPlease schedule an appointment at your earliest convenience.\nThank you.` : `\n请尽快安排预约。\n谢谢。`;
        request += closing;
        return request;
      };

      return (
        <div className={`${t.bg} pb-4 min-h-full overflow-hidden`} style={s.bg}>
          <div className="bg-gradient-to-r from-purple-500 to-pink-600 text-white p-6 pt-12 shadow-lg">
            <button
              onClick={() => setBookingStep('symptoms')}
              className="flex items-center gap-2 mb-4 hover:bg-white/20 rounded-lg px-3 py-2 transition-all"
            >
              <ChevronRight size={20} className="rotate-180" />
              {language === 'ko' ? '뒤로가기' : language === 'en' ? 'Back' : '返回'}
            </button>
            <h2 className="text-2xl font-bold">{language === 'ko' ? 'AI 분석 결과' : language === 'en' ? 'AI Analysis Results' : 'AI分析结果'}</h2>
            <p className="text-purple-100 mt-1">{language === 'ko' ? '의사에게 전달될 요청사항' : language === 'en' ? 'Request to be sent to the doctor' : '将发送给医生的请求'}</p>
          </div>

          <div className="p-4 space-y-4">
            <div className={`${t.card} rounded-xl ${t.shadow} p-4`}>
              <div className="flex items-center gap-3 mb-4">
                <div className={`w-12 h-12 ${isDark ? 'bg-purple-900/40' : 'bg-purple-100'} rounded-full flex items-center justify-center`}>
                  <span className="text-2xl">🤖</span>
                </div>
                <div>
                  <h3 className={`font-bold text-lg ${t.text}`}>{language === 'ko' ? 'AI가 생성한 요청사항' : language === 'en' ? 'AI Generated Request' : 'AI生成的请求'}</h3>
                  <p className={`text-sm ${t.textSecondary}`}>{language === 'ko' ? '의사가 이 내용을 받게 됩니다' : language === 'en' ? 'The doctor will receive this' : '医生将收到此内容'}</p>
                </div>
              </div>

              <div className={`${isDark ? 'bg-gray-700 border-gray-600' : 'bg-gray-50 border-gray-200'} rounded-lg p-4 mb-4 border`}>
                <pre className={`text-sm whitespace-pre-wrap font-sans ${t.text}`}>
                  {generateAIRequest()}
                </pre>
              </div>

              <div className={`${isDark ? 'bg-gray-800 border-gray-700' : 'bg-green-50 border-green-200'} border rounded-lg p-4`}>
                <h4 className={`font-semibold ${isDark ? 'text-gray-100' : 'text-green-900'} mb-2 flex items-center gap-2`}>
                  <Check className={`${isDark ? 'text-green-400' : 'text-green-600'}`} size={20} />
                  {language === 'ko' ? 'AI 추천 치료 요약' : language === 'en' ? 'AI Recommended Treatment Summary' : 'AI推荐治疗摘要'}
                </h4>
                <ul className={`text-sm ${isDark ? 'text-gray-300' : 'text-green-800'} space-y-1`}>
                  {selectedTeeth.map(tooth => (
                    <li key={tooth}>
                      • {language === 'ko' ? `치아 #${tooth}` : language === 'en' ? `Tooth #${tooth}` : `牙齿#${tooth}`}: {toothSymptoms[tooth]}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className={`${t.card} rounded-xl ${t.shadow} p-4`}>
              <h4 className={`font-semibold mb-3 ${t.text}`}>{language === 'ko' ? '예약 정보' : language === 'en' ? 'Booking Information' : '预约信息'}</h4>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className={t.textSecondary}>{language === 'ko' ? '치과:' : language === 'en' ? 'Clinic:' : '诊所：'}</span>
                  <span className={`font-semibold ${t.text}`}>{selectedClinic?.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className={t.textSecondary}>{language === 'ko' ? '위치:' : language === 'en' ? 'Location:' : '位置：'}</span>
                  <span className={`font-semibold ${t.text}`}>{selectedClinic?.address || selectedClinic?.location}</span>
                </div>
                <div className="flex justify-between">
                  <span className={t.textSecondary}>{language === 'ko' ? '선택한 치아:' : language === 'en' ? 'Selected Teeth:' : '选择的牙齿：'}</span>
                  <span className={`font-semibold ${t.text}`}>{selectedTeeth.length}{language === 'ko' ? '개' : language === 'en' ? '' : ''}</span>
                </div>
              </div>
            </div>

            <div className={`${t.card} rounded-xl ${t.shadow} p-4`}>
              <h4 className={`font-semibold mb-3 ${t.text}`}>{language === 'ko' ? '희망 날짜 및 시간' : language === 'en' ? 'Preferred Date & Time' : '首选日期和时间'}</h4>
              <div className="space-y-3">
                <div>
                  <label className={`text-sm ${t.textSecondary} mb-1 block`}>{language === 'ko' ? '날짜' : language === 'en' ? 'Date' : '日期'}</label>
                  <input
                    type="date"
                    value={selectedDate}
                    onChange={(e) => setSelectedDate(e.target.value)}
                    min={new Date().toISOString().split('T')[0]}
                    className={`w-full p-3 border rounded-lg focus:ring-2 focus:ring-purple-500 ${t.input}`}
                  />
                </div>
                <div>
                  <label className={`text-sm ${t.textSecondary} mb-1 block`}>{language === 'ko' ? '시간' : language === 'en' ? 'Time' : '时间'}</label>
                  <select
                    value={selectedTime}
                    onChange={(e) => setSelectedTime(e.target.value)}
                    className={`w-full p-3 border rounded-lg focus:ring-2 focus:ring-purple-500 ${t.input}`}
                  >
                    <option value="">{language === 'ko' ? '시간을 선택하세요' : language === 'en' ? 'Select time' : '选择时间'}</option>
                    <option value="09:00">09:00</option>
                    <option value="09:30">09:30</option>
                    <option value="10:00">10:00</option>
                    <option value="10:30">10:30</option>
                    <option value="11:00">11:00</option>
                    <option value="11:30">11:30</option>
                    <option value="13:00">13:00</option>
                    <option value="13:30">13:30</option>
                    <option value="14:00">14:00</option>
                    <option value="14:30">14:30</option>
                    <option value="15:00">15:00</option>
                    <option value="15:30">15:30</option>
                    <option value="16:00">16:00</option>
                    <option value="16:30">16:30</option>
                    <option value="17:00">17:00</option>
                    <option value="17:30">17:30</option>
                  </select>
                </div>
              </div>
            </div>

            <div className={`${isDark ? 'bg-gray-800 border-gray-700' : 'bg-blue-50 border-blue-200'} border rounded-xl p-4 flex items-center gap-3`}>
              <Calendar className={`${isDark ? 'text-blue-400' : 'text-blue-500'} flex-shrink-0`} size={20} />
              <div>
                <p className={`text-sm font-semibold ${isDark ? 'text-gray-100' : 'text-blue-900'}`}>{language === 'ko' ? 'Google 캘린더 동기화' : language === 'en' ? 'Google Calendar Sync' : 'Google日历同步'}</p>
                <p className={`text-xs ${isDark ? 'text-gray-400' : 'text-blue-700'}`}>{language === 'ko' ? '예약 생성 시 Google 캘린더에 자동 추가됩니다 (준비 중)' : language === 'en' ? 'Will be automatically added to Google Calendar when appointment is created (coming soon)' : '创建预约时将自动添加到Google日历（即将推出）'}</p>
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => {
                  setBookingStep('list');
                  setSelectedTeeth([]);
                  setToothSymptoms({});
                  setSelectedClinic(null);
                  setSelectedDate('');
                  setSelectedTime('');
                }}
                className="flex-1 bg-gray-200 text-gray-700 py-4 rounded-xl hover:bg-gray-300 transition-all font-semibold"
              >
                {language === 'ko' ? '취소' : language === 'en' ? 'Cancel' : '取消'}
              </button>
              <button
                onClick={() => {
                  if (!selectedDate || !selectedTime) {
                    alert(language === 'ko' ? '날짜와 시간을 선택해주세요.' : language === 'en' ? 'Please select date and time.' : '请选择日期和时间。');
                    return;
                  }
                  const aiSummaryLines = selectedTeeth.map(tooth => {
                    const symptom = toothSymptoms[tooth];
                    let rec;
                    if (language === 'ko') {
                      rec = '정밀 검진 권장';
                      if (symptom?.includes('통증')) rec = '신경치료 또는 충치치료 검토 필요';
                      else if (symptom?.includes('시린')) rec = '민감성 치아 치료 또는 불소 도포 권장';
                      else if (symptom?.includes('잇몸')) rec = '치주 치료 및 스케일링 검토';
                      else if (symptom?.includes('충치')) rec = '충치 치료 (레진 또는 인레이) 필요';
                      else if (symptom?.includes('깨졌')) rec = '보철 치료 또는 크라운 검토';
                      else if (symptom?.includes('치석')) rec = '스케일링 및 정기 검진';
                    } else if (language === 'en') {
                      rec = 'Detailed examination recommended';
                      if (symptom?.includes('Pain')) rec = 'Root canal or cavity treatment review needed';
                      else if (symptom?.includes('Sensitivity')) rec = 'Sensitive tooth treatment or fluoride application recommended';
                      else if (symptom?.includes('Gum')) rec = 'Periodontal treatment and scaling review';
                      else if (symptom?.includes('cavity')) rec = 'Cavity treatment (resin or inlay) needed';
                      else if (symptom?.includes('Broken')) rec = 'Prosthetic treatment or crown review';
                      else if (symptom?.includes('Tartar')) rec = 'Scaling and regular checkup';
                    } else {
                      rec = '推荐精密检查';
                      if (symptom?.includes('疼痛')) rec = '需要检查根管治疗或补牙';
                      else if (symptom?.includes('敏感')) rec = '推荐敏感牙齿治疗或涂氟';
                      else if (symptom?.includes('牙龈')) rec = '牙周治疗和洁牙检查';
                      else if (symptom?.includes('蛀牙')) rec = '需要补牙（树脂或嵌体）';
                      else if (symptom?.includes('破损')) rec = '假体治疗或牙冠检查';
                      else if (symptom?.includes('洗牙')) rec = '洁牙及定期检查';
                    }
                    return `#${tooth}: ${rec}`;
                  }).join('\n');

                  const primarySymptom = Object.values(toothSymptoms)[0] || (language === 'ko' ? '정기 검진' : language === 'en' ? 'Regular checkup' : '定期检查');

                  const newAppointment = {
                    id: Date.now(),
                    date: selectedDate,
                    time: selectedTime,
                    clinic: selectedClinic?.name,
                    clinicAddress: selectedClinic?.address || selectedClinic?.location,
                    type: primarySymptom,
                    teeth: [...selectedTeeth],
                    symptoms: {...toothSymptoms},
                    aiSummary: aiSummaryLines,
                    calendarSynced: false
                  };

                  // Save to backend
                  api.bookAppointment({
                    clinic_id: selectedClinic?.id,
                    clinic_name: selectedClinic?.name,
                    clinic_address: selectedClinic?.address || selectedClinic?.location || '',
                    selected_teeth: [...selectedTeeth],
                    tooth_symptoms: {...toothSymptoms},
                    date: selectedDate,
                    time: selectedTime
                  }).catch(e => console.error('Booking failed:', e));

                  setAppointments(prev => [...prev, newAppointment]);
                  setBookingStep('list');
                  setSelectedTeeth([]);
                  setToothSymptoms({});
                  setSelectedClinic(null);
                  setSelectedDate('');
                  setSelectedTime('');
                }}
                disabled={!selectedDate || !selectedTime}
                className={`flex-1 py-4 rounded-xl transition-all font-semibold ${
                  selectedDate && selectedTime
                    ? 'bg-gradient-to-r from-purple-500 to-pink-600 text-white hover:shadow-lg'
                    : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                }`}
              >
                {language === 'ko' ? '예약 생성하기' : language === 'en' ? 'Create Booking' : '创建预约'}
              </button>
            </div>
          </div>
        </div>
      );
    }
  };

  const renderShop = () => (
    <div className={`${t.bg} pb-4 min-h-full overflow-hidden`} style={s.bg}>
      <div className="bg-gradient-to-r from-blue-500 to-purple-600 text-white p-6 pt-12 shadow-lg">
        <h2 className="text-2xl font-bold">{language === 'ko' ? '치과용품 스토어' : language === 'en' ? 'Dental Products Store' : '牙科用品商店'}</h2>
        <p className="text-blue-100 mt-1">{language === 'ko' ? 'Dental Products Shop' : language === 'en' ? 'Shop for dental care products' : '牙齿护理产品商店'}</p>
        <div className="mt-3 bg-white/20 backdrop-blur-sm rounded-lg p-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Gift className="text-yellow-300" size={24} />
            <div>
              <p className="text-sm text-blue-100">{language === 'ko' ? '보유 포인트' : language === 'en' ? 'Points Balance' : '积分余额'}</p>
              <p className="text-xl font-bold">{rewardPoints.toLocaleString()}P</p>
            </div>
          </div>
          <button className="bg-white text-blue-600 px-3 py-2 rounded-lg text-xs font-semibold hover:bg-blue-50 transition-all flex-shrink-0 whitespace-nowrap">
            {language === 'ko' ? '포인트 사용' : language === 'en' ? 'Use Points' : '使用积分'}
          </button>
        </div>
      </div>

      <div className="p-4">
        <div className="flex gap-2 mb-4 overflow-x-auto pb-2" style={{scrollbarWidth: 'none', WebkitOverflowScrolling: 'touch'}}>
          {(language === 'ko' ? ['전체', '칫솔', '치약', '구강청결제', '액세서리'] : language === 'en' ? ['All', 'Toothbrush', 'Toothpaste', 'Mouthwash', 'Accessories'] : ['全部', '牙刷', '牙膏', '漱口水', '配件']).map(cat => (
            <button
              key={cat}
              className={`px-3 py-1.5 ${isDark ? 'bg-gray-800 text-gray-200' : 'bg-white'} rounded-full text-xs font-medium whitespace-nowrap hover:bg-blue-500 hover:text-white transition-all shadow-sm flex-shrink-0`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-3">
          {dentalProducts.map(product => (
            <div key={product.id} className={`${t.card} rounded-xl ${t.shadow} overflow-hidden hover:shadow-lg transition-all`}>
              <div className="bg-gradient-to-br from-blue-50 to-purple-50 h-32 flex items-center justify-center">
                <div className="text-6xl">{product.image}</div>
              </div>
              <div className="p-3">
                <p className={`text-xs ${t.textSecondary} mb-1`}>{product.category}</p>
                <p className={`font-semibold text-sm mb-2 line-clamp-2 ${t.text}`}>{product.name}</p>
                <div className="flex items-center gap-1 mb-2">
                  <Star className="text-yellow-400 fill-yellow-400" size={12} />
                  <span className={`text-xs ${t.textSecondary}`}>{product.rating}</span>
                  <span className={`text-xs ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>({product.reviews})</span>
                </div>
                <div className="flex items-center justify-between">
                  <p className="font-bold text-blue-600">{product.price.toLocaleString()}{language === 'ko' ? '원' : language === 'en' ? '$' : '¥'}</p>
                  <button className="bg-blue-500 text-white p-2 rounded-lg hover:bg-blue-600 transition-all">
                    <ShoppingBag size={16} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const renderRewards = () => (
    <div className={`${t.bg} pb-4 min-h-full overflow-hidden`} style={s.bg}>
      <div className="bg-gradient-to-r from-purple-500 to-pink-600 text-white p-6 pt-12 shadow-lg">
        <h2 className="text-2xl font-bold">{L.rewards}</h2>
        <p className="text-blue-100 mt-1">{language === 'ko' ? '포인트 적립 및 사용' : language === 'en' ? 'Earn and redeem points' : '获得和兑换积分'}</p>
        <div className="mt-4 bg-white/20 backdrop-blur-sm rounded-xl p-4">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-3">
              <Award className="text-yellow-300" size={32} />
              <div>
                <p className="text-sm text-purple-100">{language === 'ko' ? '총 포인트' : language === 'en' ? 'Total Points' : '总积分'}</p>
                <p className="text-3xl font-bold">{rewardPoints.toLocaleString()}</p>
              </div>
            </div>
            <button
              onClick={() => setShowUploadModal(true)}
              className="bg-white text-purple-600 px-3 py-2 rounded-lg font-semibold hover:bg-purple-50 transition-all flex items-center gap-1 flex-shrink-0 text-sm"
            >
              <Upload size={16} />
              {language === 'ko' ? '포스팅' : language === 'en' ? 'Post' : '发布'}
            </button>
          </div>
        </div>
      </div>

      {/* Tab switcher */}
      <div className="flex gap-2 p-4 border-b" style={{borderColor: isDark ? '#374151' : '#e5e7eb'}}>
        <button
          onClick={() => setRewardsTab('points')}
          className={`flex-1 py-2 rounded-lg font-semibold transition-all ${
            rewardsTab === 'points'
              ? 'bg-blue-500 text-white'
              : isDark ? 'bg-gray-700 text-gray-300' : 'bg-gray-200 text-gray-700'
          }`}
        >
          {language === 'ko' ? '포인트' : language === 'en' ? 'Points' : '积分'}
        </button>
        <button
          onClick={() => setRewardsTab('shop')}
          className={`flex-1 py-2 rounded-lg font-semibold transition-all ${
            rewardsTab === 'shop'
              ? 'bg-blue-500 text-white'
              : isDark ? 'bg-gray-700 text-gray-300' : 'bg-gray-200 text-gray-700'
          }`}
        >
          {language === 'ko' ? '상점' : language === 'en' ? 'Shop' : '商店'}
        </button>
      </div>

      {/* Points Tab */}
      {rewardsTab === 'points' && (
        <div className="p-4 space-y-4">
          <div className="bg-gradient-to-br from-yellow-400 to-orange-500 text-white rounded-xl p-4 overflow-hidden">
            <h3 className="font-bold text-lg mb-3 flex items-center gap-2">
              <Gift size={24} />
              {language === 'ko' ? '포인트 적립 방법' : language === 'en' ? 'How to earn points' : '如何赚取积分'}
            </h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between items-center">
                <span>{language === 'ko' ? '• 양치 인증' : language === 'en' ? '• Brushing verification' : '• 刷牙验证'}</span>
                <span className="font-bold">+10P</span>
              </div>
              <div className="flex justify-between items-center">
                <span>{language === 'ko' ? '• 포스팅' : language === 'en' ? '• Posting' : '• 发布'}</span>
                <span className="font-bold">+50P</span>
              </div>
              <div className="flex justify-between items-center">
                <span>{language === 'ko' ? '• 7일 연속 스트릭' : language === 'en' ? '• 7-day streak' : '• 7天连续记录'}</span>
                <span className="font-bold">+20P</span>
              </div>
              <div className="flex justify-between items-center">
                <span>{language === 'ko' ? '• 치실 사용' : language === 'en' ? '• Flossing' : '• 使用牙线'}</span>
                <span className="font-bold">+5P</span>
              </div>
              <div className="flex justify-between items-center">
                <span>{language === 'ko' ? '• 구강청결제' : language === 'en' ? '• Mouthwash' : '• 漱口水'}</span>
                <span className="font-bold">+3P</span>
              </div>
              <div className="flex justify-between items-center">
                <span>{language === 'ko' ? '• 설문 완료' : language === 'en' ? '• Survey' : '• 问卷'}</span>
                <span className="font-bold">+100P</span>
              </div>
            </div>
          </div>

          <h3 className={`font-bold text-lg mt-6 mb-3 ${t.text}`}>{language === 'ko' ? '포인트 이력' : language === 'en' ? 'Points History' : '积分历史'}</h3>
          {pointsHistory.length === 0 ? (
            <div className={`${t.card} rounded-xl p-6 text-center`}>
              <p className={t.textSecondary}>{language === 'ko' ? '포인트 거래가 아직 없습니다' : language === 'en' ? 'No points transactions yet' : '还没有积分交易'}</p>
            </div>
          ) : (
            pointsHistory.map(entry => (
              <div key={entry.id} className={`${t.card} rounded-xl p-4 flex items-center justify-between`}>
                <div className="flex items-center gap-3">
                  <Award size={20} className="text-yellow-500" />
                  <div>
                    <p className={`font-semibold ${t.text}`}>{entry.description}</p>
                    <p className={`text-sm ${t.textSecondary}`}>{entry.date}</p>
                  </div>
                </div>
                <p className="font-bold text-green-600">+{entry.points}P</p>
              </div>
            ))
          )}

          <h3 className={`font-bold text-lg mt-6 mb-3 ${t.text}`}>{language === 'ko' ? '내 포스팅' : language === 'en' ? 'My Posts' : '我的帖子'}</h3>
          {userPosts.map(post => (
            <div key={post.id} className={`${t.card} rounded-xl ${t.shadow} overflow-hidden`}>
              <div className="bg-gradient-to-br from-blue-100 to-purple-100 h-48 flex items-center justify-center">
                <div className="text-7xl">{post.image}</div>
              </div>
              <div className="p-4">
                <p className={`text-sm mb-3 ${t.text}`}>{post.caption}</p>
                <div className={`flex items-center justify-between text-sm ${t.textSecondary} mb-3`}>
                  <div className="flex gap-4">
                    <span className="flex items-center gap-1">
                      <Heart size={16} className="text-red-500" />
                      {post.likes}
                    </span>
                    <span className="flex items-center gap-1">
                      <MessageCircle size={16} className="text-blue-500" />
                      {post.comments}
                    </span>
                  </div>
                  <span className="text-green-600 font-semibold">+{post.points}P</span>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => setShowShareModal(post)}
                    className="flex-1 bg-blue-500 text-white py-2 rounded-lg hover:bg-blue-600 transition-all flex items-center justify-center gap-2"
                  >
                    <Share2 size={16} />
                    {language === 'ko' ? '공유하기' : language === 'en' ? 'Share' : '分享'}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Shop Tab */}
      {rewardsTab === 'shop' && (
        <div className="p-4">
          <div className="flex gap-2 mb-4 overflow-x-auto pb-2">
            {(language === 'ko' ? ['전체', '칫솔', '치약', '구강청결제', '액세서리'] : language === 'en' ? ['All', 'Toothbrush', 'Toothpaste', 'Mouthwash', 'Accessories'] : ['全部', '牙刷', '牙膏', '漱口水', '配件']).map(cat => (
              <button
                key={cat}
                className={`px-4 py-2 ${isDark ? 'bg-gray-800 text-gray-200' : 'bg-white'} rounded-full text-sm font-medium whitespace-nowrap hover:bg-blue-500 hover:text-white transition-all shadow-sm`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-4">
            {dentalProducts.map(product => (
              <div key={product.id} className={`${t.card} rounded-xl ${t.shadow} overflow-hidden hover:shadow-lg transition-all`}>
                <div className="bg-gradient-to-br from-blue-50 to-purple-50 h-40 flex items-center justify-center">
                  <div className="text-6xl">{product.image}</div>
                </div>
                <div className="p-3">
                  <p className={`text-xs ${t.textSecondary} mb-1`}>{product.category}</p>
                  <p className={`font-semibold text-sm mb-2 line-clamp-2 ${t.text}`}>{product.name}</p>
                  <div className="flex items-center gap-1 mb-2">
                    <Star className="text-yellow-400 fill-yellow-400" size={12} />
                    <span className={`text-xs ${t.textSecondary}`}>{product.rating}</span>
                    <span className={`text-xs ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>({product.reviews})</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <p className="font-bold text-blue-600">{product.price.toLocaleString()}P</p>
                    <button
                      onClick={() => setShowPurchaseModal(product)}
                      className="bg-blue-500 text-white p-2 rounded-lg hover:bg-blue-600 transition-all"
                    >
                      <ShoppingBag size={16} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );

  // Load social feed when navigating to social screen
  useEffect(() => {
    if (currentScreen === 'social' && !socialLoaded && !socialLoading) {
      loadSocialFeed();
    }
  }, [currentScreen, socialLoaded, socialLoading, loadSocialFeed]);

  const renderSocial = () => {

    const platformTabs = [
      { key: 'all', label: language === 'ko' ? '전체' : language === 'en' ? 'All' : '全部' },
      { key: 'youtube', label: 'YouTube' },
      { key: 'tiktok', label: 'TikTok' },
      { key: 'article', label: language === 'ko' ? '아티클' : language === 'en' ? 'Articles' : '文章' },
    ];

    const getPlatformBadge = (platform) => {
      switch (platform) {
        case 'youtube': return <div className="bg-red-600 text-white px-2 py-1 rounded text-xs font-semibold flex items-center gap-1"><Video size={12} />YouTube</div>;
        case 'tiktok': return <div className="bg-black text-white px-2 py-1 rounded text-xs font-semibold">TikTok</div>;
        case 'article': return <div className="bg-green-600 text-white px-2 py-1 rounded text-xs font-semibold flex items-center gap-1"><FileText size={12} />{language === 'ko' ? '아티클' : 'Article'}</div>;
        default: return <div className="bg-gray-600 text-white px-2 py-1 rounded text-xs font-semibold">{platform}</div>;
      }
    };

    const getThumbnail = (item) => {
      if (item.thumbnail && item.thumbnail.startsWith('http')) {
        return <img src={item.thumbnail} alt={item.title} className="w-full h-full object-cover" />;
      }
      // Fallback emoji
      const emoji = item.platform === 'youtube' ? '🎥' : item.platform === 'tiktok' ? '📱' : item.platform === 'article' ? '📰' : '📸';
      return <div className="text-6xl">{emoji}</div>;
    };

    return (
      <div className={`${t.bg} pb-4 min-h-full overflow-hidden`} style={s.bg}>
        <div className="bg-gradient-to-r from-blue-500 to-purple-600 text-white p-6 pt-12 shadow-lg">
          <h2 className="text-2xl font-bold">{language === 'ko' ? '치아 건강 콘텐츠' : language === 'en' ? 'Dental Health Content' : '牙齿健康内容'}</h2>
          <p className="text-blue-100 mt-1">{language === 'ko' ? '전문가 팁 및 교육 자료' : language === 'en' ? 'Expert tips and educational materials' : '专家提示和教育资料'}</p>
        </div>

        {/* Search bar */}
        <div className="p-4 pb-0">
          <div className="flex gap-2">
            <div className={`flex-1 flex items-center ${isDark ? 'bg-gray-700' : 'bg-gray-100'} rounded-lg px-3`}>
              <Search size={18} className={isDark ? 'text-gray-400' : 'text-gray-500'} />
              <input
                type="text"
                value={socialSearchQuery}
                onChange={(e) => setSocialSearchQuery(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSocialSearch()}
                placeholder={language === 'ko' ? '치아 건강 콘텐츠 검색...' : language === 'en' ? 'Search dental content...' : '搜索牙齿健康内容...'}
                className={`flex-1 bg-transparent py-2 px-2 outline-none text-sm ${t.text}`}
              />
            </div>
            <button
              onClick={handleSocialSearch}
              className="bg-blue-500 text-white px-3 rounded-lg hover:bg-blue-600 transition-all flex-shrink-0"
            >
              <Search size={18} />
            </button>
            <button
              onClick={() => { setSocialSearchQuery(''); loadSocialFeed(socialPlatformFilter, true); }}
              className={`px-3 rounded-lg transition-all flex-shrink-0 ${isDark ? 'bg-gray-700 text-gray-300 hover:bg-gray-600' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
            >
              <RefreshCw size={18} className={socialLoading ? 'animate-spin' : ''} />
            </button>
          </div>
        </div>

        {/* Platform filter tabs */}
        <div className="px-4 pt-3 pb-1">
          <div className="flex gap-2 overflow-x-auto scrollbar-hide">
            {platformTabs.map(tab => (
              <button
                key={tab.key}
                onClick={() => {
                  setSocialPlatformFilter(tab.key);
                  setSocialSearchQuery('');
                  loadSocialFeed(tab.key);
                }}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${
                  socialPlatformFilter === tab.key
                    ? 'bg-blue-500 text-white'
                    : isDark ? 'bg-gray-700 text-gray-300' : 'bg-gray-100 text-gray-600'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Content */}
        <div className="p-4 space-y-4">
          {socialLoading ? (
            // Skeleton loading cards
            [1, 2, 3].map(i => (
              <div key={i} className={`${t.card} rounded-xl ${t.shadow} overflow-hidden animate-pulse`}>
                <div className={`h-44 ${isDark ? 'bg-gray-700' : 'bg-gray-200'}`} />
                <div className="p-4 space-y-2">
                  <div className={`h-4 rounded ${isDark ? 'bg-gray-700' : 'bg-gray-200'} w-3/4`} />
                  <div className={`h-3 rounded ${isDark ? 'bg-gray-700' : 'bg-gray-200'} w-1/2`} />
                </div>
              </div>
            ))
          ) : socialFeed.length === 0 ? (
            <div className={`text-center py-12 ${t.textSecondary}`}>
              <Search size={48} className="mx-auto mb-4 opacity-30" />
              <p className="font-semibold">{language === 'ko' ? '콘텐츠를 불러오는 중...' : language === 'en' ? 'Loading content...' : '正在加载内容...'}</p>
              <p className="text-sm mt-1">{language === 'ko' ? '새로고침을 눌러 다시 시도해보세요' : language === 'en' ? 'Press refresh to try again' : '按刷新重试'}</p>
            </div>
          ) : (
            socialFeed.map((item, idx) => (
              <div key={`feed-${idx}`} className={`${t.card} rounded-xl ${t.shadow} overflow-hidden hover:shadow-lg transition-all`}>
                {item.platform === 'article' ? (
                  // Article card — horizontal layout
                  <div className="flex">
                    <div className={`w-24 h-24 flex-shrink-0 flex items-center justify-center ${isDark ? 'bg-gray-700' : 'bg-gradient-to-br from-green-100 to-green-200'}`}>
                      {item.thumbnail && item.thumbnail.startsWith('http') ? (
                        <img src={item.thumbnail} alt="" className="w-full h-full object-cover" />
                      ) : (
                        <FileText size={32} className="text-green-500" />
                      )}
                    </div>
                    <div className="flex-1 p-3 min-w-0">
                      <div className="flex items-start gap-2 mb-1">
                        {getPlatformBadge('article')}
                      </div>
                      <p className={`font-semibold text-sm mb-1 line-clamp-2 ${t.text}`}>{item.title}</p>
                      {item.author && <p className={`text-xs ${t.textSecondary}`}>{item.author}</p>}
                      <button
                        onClick={() => setShowVideoModal(item)}
                        className="text-blue-600 hover:text-blue-700 text-xs font-medium flex items-center gap-1 mt-1"
                      >
                        {language === 'ko' ? '읽기' : language === 'en' ? 'Read' : '阅读'}
                        <ExternalLink size={12} />
                      </button>
                    </div>
                  </div>
                ) : (
                  // Video card — vertical layout
                  <>
                    <div className={`relative h-44 flex items-center justify-center ${isDark ? 'bg-gray-700' : 'bg-gradient-to-br from-gray-200 to-gray-300'}`}>
                      {getThumbnail(item)}
                      {item.duration && (
                        <div className="absolute bottom-2 right-2 bg-black/80 text-white px-2 py-1 rounded text-xs font-semibold">
                          {item.duration}
                        </div>
                      )}
                      <div className="absolute top-2 left-2">
                        {getPlatformBadge(item.platform)}
                      </div>
                    </div>
                    <div className="p-4">
                      <p className={`font-semibold mb-1 text-sm line-clamp-2 ${t.text}`}>{item.title}</p>
                      {item.author && <p className={`text-xs mb-2 ${t.textSecondary}`}>{item.author}</p>}
                      <div className={`flex items-center justify-between text-sm ${t.textSecondary}`}>
                        <span>{item.views ? `${item.views} views` : ''}</span>
                        <button
                          onClick={() => setShowVideoModal(item)}
                          className="text-blue-600 hover:text-blue-700 font-medium flex items-center gap-1"
                        >
                          {language === 'ko' ? '시청하기' : language === 'en' ? 'Watch' : '观看'}
                          <ChevronRight size={16} />
                        </button>
                      </div>
                    </div>
                  </>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    );
  };

  const renderProfile = () => (
    <div className={`${t.bg} pb-4 min-h-full overflow-hidden`} style={s.bg}>
      <div className="bg-gradient-to-r from-blue-500 to-purple-600 text-white p-6 pt-12 shadow-lg">
        <button
          onClick={() => setCurrentScreen('settings')}
          className="flex items-center gap-2 mb-4 hover:bg-white/20 rounded-lg px-3 py-2 transition-all"
        >
          <ChevronRight size={20} className="rotate-180" />
          {language === 'ko' ? '뒤로가기' : language === 'en' ? 'Back' : '返回'}
        </button>
        <h2 className="text-2xl font-bold">{language === 'ko' ? '프로필' : language === 'en' ? 'Profile' : '个人资料'}</h2>
        <p className="text-blue-100 mt-1">{language === 'ko' ? '내 정보 관리' : language === 'en' ? 'Manage my information' : '管理我的信息'}</p>
      </div>

      <div className="p-4 space-y-4">
        {/* Profile photo section */}
        <div className="flex flex-col items-center">
          <div className="w-24 h-24 bg-gradient-to-br from-blue-100 to-purple-100 rounded-full flex items-center justify-center text-5xl shadow-md mb-3">
            {profile.profileEmoji}
          </div>
          {editingProfile && (
            <div className="flex gap-2 flex-wrap justify-center">
              {['😊', '😎', '🦷', '😁', '🤗', '🧑‍⚕️', '👩‍⚕️', '🐻'].map(emoji => (
                <button
                  key={emoji}
                  onClick={() => setProfile(prev => ({ ...prev, profileEmoji: emoji }))}
                  className={`text-2xl p-2 rounded-full transition-all ${profile.profileEmoji === emoji ? 'bg-blue-100 ring-2 ring-blue-500' : 'hover:bg-gray-100'}`}
                >
                  {emoji}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Profile fields */}
        <div className={`${t.card} rounded-xl ${t.shadow} overflow-hidden`}>
          <div className={`p-4 ${isDark ? 'bg-gray-700' : 'bg-gray-50'} ${t.cardBorder} flex items-center justify-between`}>
            <h3 className={`font-bold ${t.text}`}>{language === 'ko' ? '기본 정보' : language === 'en' ? 'Basic Information' : '基本信息'}</h3>
            <button
              onClick={() => setEditingProfile(!editingProfile)}
              className={`px-4 py-1.5 rounded-lg text-sm font-semibold transition-all ${editingProfile ? 'bg-green-500 text-white hover:bg-green-600' : 'bg-blue-500 text-white hover:bg-blue-600'}`}
            >
              {editingProfile ? (language === 'ko' ? '저장' : language === 'en' ? 'Save' : '保存') : (language === 'ko' ? '편집' : language === 'en' ? 'Edit' : '编辑')}
            </button>
          </div>
          <div className={t.divider}>
            {/* Name */}
            <div className="p-4">
              <label className={`text-xs ${t.textMuted} mb-1 block`}>{language === 'ko' ? '이름' : language === 'en' ? 'Name' : '名字'}</label>
              {editingProfile ? (
                <input
                  type="text"
                  value={profile.name}
                  onChange={(e) => {
                    const val = e.target.value;
                    setProfile(prev => ({ ...prev, name: val }));
                    setUserName(val);
                  }}
                  className={`w-full p-2 border rounded-lg focus:ring-2 focus:ring-blue-500 ${t.input}`}
                />
              ) : (
                <p className={`font-medium ${t.text}`}>{profile.name || (language === 'ko' ? '이름을 입력해주세요' : language === 'en' ? 'Please enter your name' : '请输入您的名字')}</p>
              )}
            </div>

            {/* Email */}
            <div className="p-4">
              <label className={`text-xs ${t.textMuted} mb-1 block`}>{language === 'ko' ? '이메일' : language === 'en' ? 'Email' : '电子邮件'}</label>
              {editingProfile ? (
                <input
                  type="email"
                  value={profile.email}
                  onChange={(e) => {
                    const val = e.target.value;
                    setProfile(prev => ({ ...prev, email: val }));
                  }}
                  className={`w-full p-2 border rounded-lg focus:ring-2 focus:ring-blue-500 ${t.input}`}
                />
              ) : (
                <p className={`font-medium ${t.text}`}>{profile.email || (language === 'ko' ? '이메일을 입력해주세요' : language === 'en' ? 'Please enter your email' : '请输入您的电子邮件')}</p>
              )}
            </div>

            {/* Phone */}
            <div className="p-4">
              <label className={`text-xs ${t.textMuted} mb-1 block`}>{language === 'ko' ? '전화번호' : language === 'en' ? 'Phone' : '电话号码'}</label>
              {editingProfile ? (
                <input
                  type="tel"
                  value={profile.phone}
                  onChange={(e) => {
                    const val = e.target.value;
                    setProfile(prev => ({ ...prev, phone: val }));
                  }}
                  placeholder="010-0000-0000"
                  className={`w-full p-2 border rounded-lg focus:ring-2 focus:ring-blue-500 ${t.input}`}
                />
              ) : (
                <p className={`font-medium ${t.text}`}>{profile.phone || (language === 'ko' ? '전화번호를 입력해주세요' : language === 'en' ? 'Please enter your phone number' : '请输入您的电话号码')}</p>
              )}
            </div>

            {/* Date of Birth */}
            <div className="p-4">
              <label className={`text-xs ${t.textMuted} mb-1 block`}>{language === 'ko' ? '생년월일' : language === 'en' ? 'Date of Birth' : '出生日期'}</label>
              {editingProfile ? (
                <input
                  type="date"
                  value={profile.birthDate}
                  onChange={(e) => {
                    const val = e.target.value;
                    setProfile(prev => ({ ...prev, birthDate: val }));
                  }}
                  className={`w-full p-2 border rounded-lg focus:ring-2 focus:ring-blue-500 ${t.input}`}
                />
              ) : (
                <p className={`font-medium ${t.text}`}>{profile.birthDate || (language === 'ko' ? '생년월일을 입력해주세요' : language === 'en' ? 'Please enter your birth date' : '请输入您的出生日期')}</p>
              )}
            </div>

            {/* Gender */}
            <div className="p-4">
              <label className={`text-xs ${t.textMuted} mb-1 block`}>{language === 'ko' ? '성별' : language === 'en' ? 'Gender' : '性别'}</label>
              {editingProfile ? (
                <div className="flex gap-3">
                  {(language === 'ko' ? [{value: 'male', label: '남성'}, {value: 'female', label: '여성'}, {value: 'other', label: '기타'}] : language === 'en' ? [{value: 'male', label: 'Male'}, {value: 'female', label: 'Female'}, {value: 'other', label: 'Other'}] : [{value: 'male', label: '男性'}, {value: 'female', label: '女性'}, {value: 'other', label: '其他'}]).map(opt => (
                    <button
                      key={opt.value}
                      onClick={() => setProfile(prev => ({ ...prev, gender: opt.value }))}
                      className={`flex-1 p-2 rounded-lg border-2 text-sm transition-all ${
                        profile.gender === opt.value ? 'border-blue-500 bg-blue-50 text-blue-700 font-semibold' : `${isDark ? 'border-gray-600 hover:border-gray-500' : 'border-gray-300 hover:border-gray-400'}`
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              ) : (
                <p className={`font-medium ${t.text}`}>
                  {profile.gender === 'male' ? (language === 'ko' ? '남성' : language === 'en' ? 'Male' : '男性') : profile.gender === 'female' ? (language === 'ko' ? '여성' : language === 'en' ? 'Female' : '女性') : profile.gender === 'other' ? (language === 'ko' ? '기타' : language === 'en' ? 'Other' : '其他') : (language === 'ko' ? '성별을 선택해주세요' : language === 'en' ? 'Please select gender' : '请选择性别')}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Account info (read-only) */}
        <div className={`${t.card} rounded-xl ${t.shadow} overflow-hidden`}>
          <div className={`p-4 ${isDark ? 'bg-gray-700' : 'bg-gray-50'} ${t.cardBorder}`}>
            <h3 className={`font-bold ${t.text}`}>{language === 'ko' ? '계정 정보' : language === 'en' ? 'Account Information' : '账户信息'}</h3>
          </div>
          <div className={t.divider}>
            <div className="p-4 flex items-center justify-between">
              <div>
                <p className={`text-xs ${t.textMuted}`}>{language === 'ko' ? '가입 방법' : language === 'en' ? 'Sign-up Method' : '注册方式'}</p>
                <p className={`font-medium ${t.text}`}>{profile.email?.includes('kakao') ? (language === 'ko' ? '카카오 로그인' : language === 'en' ? 'Kakao Login' : '卡卡奥登录') : (language === 'ko' ? 'Google 로그인' : language === 'en' ? 'Google Login' : 'Google登录')}</p>
              </div>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center ${profile.email?.includes('kakao') ? 'bg-yellow-400' : 'bg-gradient-to-r from-blue-500 to-red-500'}`}>
                <span className="text-white text-xs font-bold">{profile.email?.includes('kakao') ? 'K' : 'G'}</span>
              </div>
            </div>
            <div className="p-4">
              <p className={`text-xs ${t.textMuted}`}>{language === 'ko' ? '보유 포인트' : language === 'en' ? 'Points Balance' : '积分余额'}</p>
              <p className={`font-bold text-lg ${t.text}`}>{rewardPoints.toLocaleString()}P</p>
            </div>
            <div className="p-4">
              <p className={`text-xs ${t.textMuted}`}>{language === 'ko' ? '설문 상태' : language === 'en' ? 'Survey Status' : '问卷状态'}</p>
              <p className={`font-medium ${surveyCompleted ? 'text-green-600' : 'text-orange-500'}`}>
                {surveyCompleted ? (language === 'ko' ? '완료됨 ✓' : language === 'en' ? 'Completed ✓' : '已完成 ✓') : (language === 'ko' ? '미완료' : language === 'en' ? 'Incomplete' : '未完成')}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const renderSettings = () => (
    <div className={`${t.bg} pb-4 min-h-full overflow-hidden`} style={s.bg}>
      <div className="bg-gradient-to-r from-gray-700 to-gray-900 text-white p-6 pt-12 shadow-lg">
        <h2 className="text-2xl font-bold">{L.settings}</h2>
        <p className="text-gray-300 mt-1">{language === 'ko' ? '앱 환경설정' : language === 'en' ? 'App preferences' : '应用偏好'}</p>
      </div>

      <div className="p-4 space-y-4">
        <div className={`${t.card} rounded-xl ${t.shadow}`}>
          <div className={`p-4 ${isDark ? 'bg-gray-700' : 'bg-gray-50'} ${t.cardBorder} rounded-t-xl`}>
            <h3 className={`font-bold ${t.text}`}>{L.accountSettings}</h3>
          </div>

          <div
            onClick={() => setCurrentScreen('profile')}
            className={`p-4 flex items-center justify-between cursor-pointer ${t.cardBorder} ${isDark ? 'active:bg-gray-700' : 'active:bg-gray-100'}`}
          >
            <div className="flex items-center gap-3 pointer-events-none">
              <User className={isDark ? 'text-gray-400' : 'text-gray-600'} size={20} />
              <span className={t.text}>{language === 'ko' ? '프로필 편집' : language === 'en' ? 'Edit Profile' : '编辑个人资料'}</span>
            </div>
            <ChevronRight className={isDark ? 'text-gray-500' : 'text-gray-400'} size={20} />
          </div>

          <button
            onClick={() => setShowPasswordModal(true)}
            className={`w-full p-4 flex items-center justify-between cursor-pointer ${t.cardBorder} ${isDark ? 'active:bg-gray-700' : 'active:bg-gray-100'}`}
          >
            <div className="flex items-center gap-3">
              <Lock className={isDark ? 'text-gray-400' : 'text-gray-600'} size={20} />
              <span className={t.text}>{language === 'ko' ? '비밀번호 변경' : language === 'en' ? 'Change Password' : '更改密码'}</span>
            </div>
            <ChevronRight className={isDark ? 'text-gray-500' : 'text-gray-400'} size={20} />
          </button>

          <button
            onClick={() => setShowEmailModal(true)}
            className={`w-full p-4 flex items-center justify-between cursor-pointer rounded-b-xl ${isDark ? 'active:bg-gray-700' : 'active:bg-gray-100'}`}
          >
            <div className="flex items-center gap-3">
              <Mail className={isDark ? 'text-gray-400' : 'text-gray-600'} size={20} />
              <span className={t.text}>{language === 'ko' ? '이메일 설정' : language === 'en' ? 'Email Settings' : '电子邮件设置'}</span>
            </div>
            <ChevronRight className={isDark ? 'text-gray-500' : 'text-gray-400'} size={20} />
          </button>
        </div>

        <div className={`${t.card} rounded-xl ${t.shadow} overflow-hidden`}>
          <div className={`p-4 ${isDark ? 'bg-gray-700' : 'bg-gray-50'} ${t.cardBorder}`}>
            <h3 className={`font-bold ${t.text}`}>{L.notificationSettings}</h3>
          </div>
          <div className={t.divider}>
            <div className="p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Bell className={isDark ? 'text-gray-400' : 'text-gray-600'} size={20} />
                <span className={t.text}>{L.pushNotifications}</span>
              </div>
              <button
                onClick={() => { setSettings(prev => { const n = {...prev, notifications: !prev.notifications}; api.updateSettings(n); return n; }); }}
                className={`relative inline-flex items-center w-12 h-6 rounded-full transition-colors duration-300 ${settings.notifications ? 'bg-green-500' : `${isDark ? 'bg-gray-600' : 'bg-gray-300'}`}`}
              >
                <span className={`inline-block w-5 h-5 bg-white rounded-full shadow-md transform transition-transform duration-300 ${settings.notifications ? 'translate-x-6' : 'translate-x-0.5'}`} />
              </button>
            </div>
            <div className="p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Volume2 className={isDark ? 'text-gray-400' : 'text-gray-600'} size={20} />
                <span className={t.text}>{L.sound}</span>
              </div>
              <button
                onClick={() => { setSettings(prev => { const n = {...prev, sound: !prev.sound}; api.updateSettings(n); return n; }); }}
                className={`relative inline-flex items-center w-12 h-6 rounded-full transition-colors duration-300 ${settings.sound ? 'bg-green-500' : `${isDark ? 'bg-gray-600' : 'bg-gray-300'}`}`}
              >
                <span className={`inline-block w-5 h-5 bg-white rounded-full shadow-md transform transition-transform duration-300 ${settings.sound ? 'translate-x-6' : 'translate-x-0.5'}`} />
              </button>
            </div>
            <div className="p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Smartphone className={isDark ? 'text-gray-400' : 'text-gray-600'} size={20} />
                <span className={t.text}>{L.vibration}</span>
              </div>
              <button
                onClick={() => { setSettings(prev => { const n = {...prev, vibration: !prev.vibration}; api.updateSettings(n); return n; }); }}
                className={`relative inline-flex items-center w-12 h-6 rounded-full transition-colors duration-300 ${settings.vibration ? 'bg-green-500' : `${isDark ? 'bg-gray-600' : 'bg-gray-300'}`}`}
              >
                <span className={`inline-block w-5 h-5 bg-white rounded-full shadow-md transform transition-transform duration-300 ${settings.vibration ? 'translate-x-6' : 'translate-x-0.5'}`} />
              </button>
            </div>
          </div>
        </div>

        <div className={`${t.card} rounded-xl ${t.shadow} overflow-hidden`}>
          <div className={`p-4 ${isDark ? 'bg-gray-700' : 'bg-gray-50'} ${t.cardBorder}`}>
            <h3 className={`font-bold ${t.text}`}>{language === 'ko' ? '앱 설정' : language === 'en' ? 'App Settings' : '应用设置'}</h3>
          </div>
          <div className={t.divider}>
            <div className="p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Globe className={t.textSecondary} size={20} />
                <div className="text-left">
                  <p className={t.text}>{L.language}</p>
                  <p className={`text-sm ${t.textSecondary}`}>{language === 'ko' ? '한국어' : language === 'en' ? 'English' : '中文'}</p>
                </div>
              </div>
              <div className="flex gap-1">
                <button
                  onClick={() => setLanguage('ko')}
                  className={`w-12 py-1 rounded text-xs font-semibold transition-all text-center ${language === 'ko' ? 'bg-blue-500 text-white' : `${isDark ? 'bg-gray-700 text-gray-300' : 'bg-gray-200 text-gray-700'}`}`}
                >
                  한국어
                </button>
                <button
                  onClick={() => setLanguage('en')}
                  className={`w-12 py-1 rounded text-xs font-semibold transition-all text-center ${language === 'en' ? 'bg-blue-500 text-white' : `${isDark ? 'bg-gray-700 text-gray-300' : 'bg-gray-200 text-gray-700'}`}`}
                >
                  EN
                </button>
                <button
                  onClick={() => setLanguage('zh')}
                  className={`w-12 py-1 rounded text-xs font-semibold transition-all text-center ${language === 'zh' ? 'bg-blue-500 text-white' : `${isDark ? 'bg-gray-700 text-gray-300' : 'bg-gray-200 text-gray-700'}`}`}
                >
                  中文
                </button>
              </div>
            </div>
            <div className="p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Moon className={t.textSecondary} size={20} />
                <div className="text-left">
                  <p className={t.text}>{L.theme}</p>
                  <p className={`text-sm ${t.textMuted}`}>{isDark ? L.darkMode : L.lightMode}</p>
                </div>
              </div>
              <button
                onClick={() => { setSettings(prev => { const n = {...prev, theme: prev.theme === 'light' ? 'dark' : 'light'}; api.updateSettings(n); return n; }); }}
                className={`relative inline-flex items-center w-12 h-6 rounded-full transition-colors duration-300 ${isDark ? 'bg-blue-500' : 'bg-gray-300'}`}
              >
                <span className={`inline-block w-5 h-5 bg-white rounded-full shadow-md transform transition-transform duration-300 ${isDark ? 'translate-x-6' : 'translate-x-0.5'}`} />
              </button>
            </div>
            <button
              onClick={() => { setSettings(prev => { const n = {...prev, photo_quality: prev.photoQuality === 'high' ? 'normal' : 'high', photoQuality: prev.photoQuality === 'high' ? 'normal' : 'high'}; api.updateSettings(n); return n; }); }}
              className={`w-full p-4 flex items-center justify-between ${isDark ? 'hover:bg-gray-700' : 'hover:bg-gray-50'} transition-all`}
            >
              <div className="flex items-center gap-3">
                <Camera className={isDark ? 'text-gray-400' : 'text-gray-600'} size={20} />
                <div className="text-left">
                  <p className={t.text}>{L.photoQuality}</p>
                  <p className={`text-sm ${t.textSecondary}`}>{settings.photoQuality === 'high' ? L.highQuality : L.normalQuality}</p>
                </div>
              </div>
              <ChevronRight className={isDark ? 'text-gray-500' : 'text-gray-400'} size={20} />
            </button>
            <div className="p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Upload className={isDark ? 'text-gray-400' : 'text-gray-600'} size={20} />
                <span className={t.text}>{L.autoBackup}</span>
              </div>
              <button
                onClick={() => { setSettings(prev => { const n = {...prev, autoBackup: !prev.autoBackup, auto_backup: !prev.autoBackup}; api.updateSettings(n); return n; }); }}
                className={`relative inline-flex items-center w-12 h-6 rounded-full transition-colors duration-300 ${settings.autoBackup ? 'bg-green-500' : `${isDark ? 'bg-gray-600' : 'bg-gray-300'}`}`}
              >
                <span className={`inline-block w-5 h-5 bg-white rounded-full shadow-md transform transition-transform duration-300 ${settings.autoBackup ? 'translate-x-6' : 'translate-x-0.5'}`} />
              </button>
            </div>
            <button
              onClick={() => setShowSurveyResetConfirm(true)}
              className={`w-full p-4 flex items-center justify-between ${isDark ? 'hover:bg-gray-700' : 'hover:bg-gray-50'} transition-all`}
            >
              <div className="flex items-center gap-3">
                <RotateCcw className={isDark ? 'text-gray-400' : 'text-gray-600'} size={20} />
                <div className="text-left">
                  <p className={t.text}>{L.redoSurvey}</p>
                  <p className={`text-sm ${t.textSecondary}`}>{language === 'ko' ? '설문 재진행' : language === 'en' ? 'Retake Survey' : '重新填写问卷'}</p>
                </div>
              </div>
              <ChevronRight className={isDark ? 'text-gray-500' : 'text-gray-400'} size={20} />
            </button>
          </div>
        </div>

        <div className={`${t.card} rounded-xl ${t.shadow} overflow-hidden`}>
          <div className={`p-4 ${isDark ? 'bg-gray-700' : 'bg-gray-50'} ${t.cardBorder}`}>
            <h3 className={`font-bold ${t.text}`}>{L.supportInfo}</h3>
          </div>
          <div className={t.divider}>
            <button
              onClick={() => setCurrentScreen('help')}
              className={`w-full p-4 flex items-center justify-between ${isDark ? 'hover:bg-gray-700' : 'hover:bg-gray-50'} transition-all`}
            >
              <div className="flex items-center gap-3">
                <HelpCircle className={isDark ? 'text-gray-400' : 'text-gray-600'} size={20} />
                <span className={t.text}>{language === 'ko' ? '도움말 센터' : language === 'en' ? 'Help Center' : '帮助中心'}</span>
              </div>
              <ChevronRight className={isDark ? 'text-gray-500' : 'text-gray-400'} size={20} />
            </button>
            <button
              onClick={() => setCurrentScreen('customerService')}
              className={`w-full p-4 flex items-center justify-between ${isDark ? 'hover:bg-gray-700' : 'hover:bg-gray-50'} transition-all`}
            >
              <div className="flex items-center gap-3">
                <Mail className={isDark ? 'text-gray-400' : 'text-gray-600'} size={20} />
                <span className={t.text}>{language === 'ko' ? '고객센터 문의' : language === 'en' ? 'Contact Support' : '联系客户支持'}</span>
              </div>
              <ChevronRight className={isDark ? 'text-gray-500' : 'text-gray-400'} size={20} />
            </button>
            <button
              onClick={() => setShowAppInfoModal(true)}
              className={`w-full p-4 flex items-center justify-between ${isDark ? 'hover:bg-gray-700' : 'hover:bg-gray-50'} transition-all`}
            >
              <div className="flex items-center gap-3">
                <Info className={isDark ? 'text-gray-400' : 'text-gray-600'} size={20} />
                <div className="text-left">
                  <p className={t.text}>{language === 'ko' ? '앱 정보' : language === 'en' ? 'App Info' : '应用信息'}</p>
                  <p className={`text-sm ${t.textSecondary}`}>{language === 'ko' ? '버전 1.0.0' : language === 'en' ? 'Version 1.0.0' : '版本 1.0.0'}</p>
                </div>
              </div>
              <ChevronRight className={isDark ? 'text-gray-500' : 'text-gray-400'} size={20} />
            </button>
          </div>
        </div>

        <button
          onClick={() => {
            setIsLoggedIn(false);
            setCurrentScreen('login');
          }}
          className="w-full bg-red-500 text-white font-semibold py-4 rounded-xl hover:bg-red-600 transition-all flex items-center justify-center gap-2"
        >
          <LogOut size={20} />
          {L.logout}
        </button>
      </div>
    </div>
  );

  const renderPhotoModal = () => (
    <div className="absolute inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <div className={`${t.modalBg} rounded-2xl p-4 w-full max-h-[90%] overflow-y-auto`}>
        <div className="flex items-center justify-between mb-4">
          <h3 className={`text-xl font-bold ${t.text}`}>{language === 'ko' ? '양치 인증하기' : language === 'en' ? 'Verify Brushing' : '验证刷牙'}</h3>
          {photoVerificationStep === 'prompt' && (
            <button
              onClick={() => { setShowPhotoModal(false); setVerifyingAlarmId(null); setPhotoVerificationStep('prompt'); }}
              className={`p-1 ${isDark ? 'text-gray-500 hover:text-gray-400' : 'text-gray-400 hover:text-gray-600'}`}
            >
              <X size={24} />
            </button>
          )}
        </div>

        {photoVerificationStep === 'prompt' && (
          <>
            <div className={`${isDark ? 'bg-gray-700 border-gray-600' : 'bg-gray-100 border-gray-300'} rounded-xl h-64 flex items-center justify-center mb-4 border-2 border-dashed`}>
              <div className="text-center">
                <Camera size={64} className={isDark ? 'text-gray-500' : 'text-gray-400'} />
                <p className={`font-semibold mb-1 ${t.text}`}>{language === 'ko' ? '젖은 칫솔 사진을 찍어주세요' : language === 'en' ? 'Take a photo of a wet toothbrush' : '请拍摄湿牙刷的照片'}</p>
                <p className={`text-sm ${t.textSecondary}`}>{language === 'ko' ? 'AI가 칫솔 상태를 자동으로 확인합니다' : language === 'en' ? 'AI will automatically check the brush status' : 'AI将自动检查牙刷状态'}</p>
              </div>
            </div>
            <button
              onClick={() => handlePhotoVerification(verifyingAlarmId)}
              className="w-full bg-gradient-to-r from-blue-500 to-purple-600 text-white py-4 rounded-xl hover:shadow-lg transition-all font-semibold flex items-center justify-center gap-2"
            >
              <Camera size={20} />
              {language === 'ko' ? '사진 촬영 및 인증' : language === 'en' ? 'Take Photo & Verify' : '拍照并验证'}
            </button>
          </>
        )}

        {photoVerificationStep === 'analyzing' && (
          <div className="text-center py-8">
            <div className="text-5xl mb-4 animate-pulse">🤖</div>
            <h4 className={`font-bold text-lg mb-2 ${t.text}`}>{language === 'ko' ? 'AI 분석 중...' : language === 'en' ? 'AI analyzing...' : 'AI分析中...'}</h4>
            <p className={`text-sm mb-4 ${t.textSecondary}`}>{language === 'ko' ? '칫솔 사진을 확인하고 있습니다' : language === 'en' ? 'Checking your toothbrush photo' : '正在检查您的牙刷照片'}</p>
            <div className={`w-full ${isDark ? 'bg-gray-700' : 'bg-gray-200'} rounded-full h-2 overflow-hidden`}>
              <div className="bg-gradient-to-r from-blue-500 to-purple-600 h-full rounded-full animate-pulse" style={{width: '70%'}}></div>
            </div>
          </div>
        )}

        {photoVerificationStep === 'success' && (
          <div className="text-center py-8">
            <div className={`w-20 h-20 ${isDark ? 'bg-green-900/30' : 'bg-green-100'} rounded-full flex items-center justify-center mx-auto mb-4`}>
              <Check size={40} className={isDark ? 'text-green-400' : 'text-green-600'} />
            </div>
            <h4 className={`font-bold text-lg ${isDark ? 'text-green-400' : 'text-green-700'} mb-2`}>{language === 'ko' ? '인증 성공!' : language === 'en' ? 'Verification successful!' : '验证成功!'}</h4>
            <p className={`text-sm ${t.textSecondary}`}>{language === 'ko' ? '양치 인증이 완료되었습니다. +10P 적립!' : language === 'en' ? 'Brushing verified. Earned +10P!' : '刷牙已验证。赚取 +10P！'}</p>
          </div>
        )}

        {photoVerificationStep === 'fail' && (
          <div className="text-center py-8">
            <div className={`w-20 h-20 ${isDark ? 'bg-red-900/30' : 'bg-red-100'} rounded-full flex items-center justify-center mx-auto mb-4`}>
              <X size={40} className={isDark ? 'text-red-400' : 'text-red-500'} />
            </div>
            <h4 className={`font-bold text-lg ${isDark ? 'text-red-400' : 'text-red-600'} mb-2`}>{language === 'ko' ? '인증 실패' : language === 'en' ? 'Verification failed' : '验证失败'}</h4>
            <p className={`text-sm mb-4 ${t.textSecondary}`}>{language === 'ko' ? '칫솔이 확인되지 않았습니다. 젖은 칫솔이 잘 보이도록 다시 촬영해주세요.' : language === 'en' ? 'Toothbrush not detected. Please retake the photo with a wet toothbrush visible.' : '未检测到牙刷。请重新拍摄湿牙刷清晰可见的照片。'}</p>
            <button
              onClick={() => setPhotoVerificationStep('prompt')}
              className="w-full bg-gradient-to-r from-blue-500 to-purple-600 text-white py-3 rounded-xl hover:shadow-lg transition-all font-semibold"
            >
              {language === 'ko' ? '다시 촬영하기' : language === 'en' ? 'Retake Photo' : '重新拍摄'}
            </button>
          </div>
        )}
      </div>
    </div>
  );

  const renderUploadModal = () => (
    <div className="absolute inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <div className={`${t.modalBg} rounded-2xl p-4 w-full max-h-[90%] overflow-y-auto`}>
        <h3 className={`text-xl font-bold mb-4 ${t.text}`}>{language === 'ko' ? '양치 인증 포스팅' : language === 'en' ? 'Post Brushing Verification' : '发布刷牙验证'}</h3>
        <div className="bg-gradient-to-br from-blue-100 to-purple-100 rounded-xl h-64 flex items-center justify-center mb-4">
          <div className="text-center">
            <Camera size={64} className="text-blue-500 mx-auto mb-2" />
            <p className={isDark ? 'text-gray-400' : 'text-gray-600'}>{language === 'ko' ? '양치 사진 업로드' : language === 'en' ? 'Upload brushing photo' : '上传刷牙照片'}</p>
          </div>
        </div>
        <textarea
          placeholder={language === 'ko' ? '캡션을 입력하세요... (필수: #양치알리미)' : language === 'en' ? 'Enter caption... (Required: #brushreminder)' : '输入字幕...（必需：#刷牙提醒）'}
          className={`w-full p-3 border rounded-lg mb-4 resize-none ${t.input}`}
          rows={3}
        />
        <div className={`${isDark ? 'bg-gray-700 border-gray-600' : 'bg-yellow-50 border-yellow-200'} border rounded-lg p-3 mb-4`}>
          <p className={`text-sm ${isDark ? 'text-gray-300' : 'text-yellow-800'} flex items-center gap-2`}>
            <Gift size={16} />
            <span>{language === 'ko' ? (<><strong>#양치알리미</strong> 해시태그 포함 시 <strong>+50P</strong> 적립!</>) : language === 'en' ? (<><strong>#brushreminder</strong> hashtag earns <strong>+50P</strong>!</>) : (<><strong>#刷牙提醒</strong> 标签赚取 <strong>+50P</strong>!</>) }</span>
          </p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={() => setShowUploadModal(false)}
            className={`flex-1 py-3 rounded-xl transition-all ${isDark ? 'bg-gray-700 text-gray-200 hover:bg-gray-600' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'}`}
          >
            {language === 'ko' ? '취소' : language === 'en' ? 'Cancel' : '取消'}
          </button>
          <button
            onClick={async () => {
              try {
                const res = await api.createPost('🦷', '오늘도 양치 완료! #양치알리미 #건강한습관', language);
                setShowUploadModal(false);
                setUserPosts(prev => [res.post, ...prev]);
                await refreshPoints();
              } catch (e) {
                console.error('Post failed:', e);
              }
            }}
            className="flex-1 bg-gradient-to-r from-purple-500 to-pink-600 text-white py-3 rounded-xl hover:shadow-lg transition-all"
          >
            {language === 'ko' ? '포스팅 (+50P)' : language === 'en' ? 'Post (+50P)' : '发布 (+50P)'}
          </button>
        </div>
      </div>
    </div>
  );

  const renderDentalWarning = () => (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center p-6 z-50">
      <div className="bg-white rounded-2xl p-6 max-w-sm w-full" style={isDark ? {backgroundColor: '#1f2937'} : {}}>
        <div className="text-center mb-5">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4" style={isDark ? {backgroundColor: '#7f1d1d33'} : {}}>
            <span className="text-3xl">🚨</span>
          </div>
          <h3 className={`text-xl font-bold mb-2 ${isDark ? 'text-gray-100' : 'text-gray-900'}`}>{language === 'ko' ? '치과 방문을 권장합니다' : language === 'en' ? 'Dental Visit Recommended' : '建议看牙医'}</h3>
          <p className={`text-sm mb-3 ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
            {language === 'ko' ? '설문 결과, 심각한 치아 건강 문제가 감지되었습니다. 통증, 출혈, 시린 증상 등의 복합적인 문제가 있으며, 전문 치과 의사의 진료가 필요합니다.' : language === 'en' ? 'Based on the survey, serious dental health issues detected. Multiple problems including pain, bleeding, and sensitivity require professional dental care.' : '根据问卷调查，检测到严重的牙齿健康问题。包括疼痛、出血和敏感症状等需要专业牙科护理。'}
          </p>
          <div className="bg-red-50 border border-red-200 rounded-lg p-3 text-left" style={isDark ? {backgroundColor: '#7f1d1d22', borderColor: '#991b1b'} : {}}>
            <p className="text-sm font-semibold text-red-700 mb-1" style={isDark ? {color: '#fca5a5'} : {}}>{language === 'ko' ? '감지된 증상:' : language === 'en' ? 'Detected Symptoms:' : '检测到的症状：'}</p>
            <ul className="text-xs text-red-600 space-y-1" style={isDark ? {color: '#fca5a5'} : {}}>
              {surveyData.bleeding === 'yes' && <li>• {language === 'ko' ? '잇몸 출혈' : language === 'en' ? 'Gum Bleeding' : '牙龈出血'}</li>}
              {surveyData.sensitivity === 'yes' && <li>• {language === 'ko' ? '시린 증상' : language === 'en' ? 'Tooth Sensitivity' : '牙齿敏感'}</li>}
              {(parseInt(surveyData.painLevel) || 0) >= 4 && <li>• {language === 'ko' ? '높은 통증 수준' : language === 'en' ? 'High Pain Level' : '高疼痛水平'} ({surveyData.painLevel}/10)</li>}
              {surveyData.painLocation && <li>• {language === 'ko' ? '통증 부위:' : language === 'en' ? 'Pain Location:' : '疼痛位置：'} {surveyData.painLocation}</li>}
            </ul>
          </div>
        </div>
        <div className="space-y-3">
          <button
            onClick={() => {
              setShowDentalWarning(false);
              handleSurveySubmit();
              setBookingStep('location');
              setCurrentScreen('appointments');
            }}
            className="w-full bg-red-500 text-white font-semibold py-3.5 rounded-xl hover:bg-red-600 transition-all flex items-center justify-center gap-2"
          >
            <Calendar size={18} />
            {language === 'ko' ? '네, 치과 예약하기' : language === 'en' ? 'Yes, book dental appointment' : '是的，预约牙科'}
          </button>
          <button
            onClick={() => {
              setShowDentalWarning(false);
              setShowDisclaimer(true);
            }}
            className={`w-full font-semibold py-3.5 rounded-xl transition-all ${isDark ? 'bg-gray-700 text-gray-300 hover:bg-gray-600' : 'bg-gray-200 text-gray-600 hover:bg-gray-300'}`}
          >
            {language === 'ko' ? '무시하기' : language === 'en' ? 'Dismiss' : '忽略'}
          </button>
        </div>
      </div>
    </div>
  );

  const renderDisclaimer = () => (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center p-6 z-50">
      <div className="bg-white rounded-2xl p-6 max-w-sm w-full" style={isDark ? {backgroundColor: '#1f2937'} : {}}>
        <div className="text-center mb-5">
          <div className="w-16 h-16 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-4" style={isDark ? {backgroundColor: '#78350f33'} : {}}>
            <span className="text-3xl">⚠️</span>
          </div>
          <h3 className={`text-xl font-bold mb-3 ${isDark ? 'text-gray-100' : 'text-gray-900'}`}>{language === 'ko' ? '면책 동의' : language === 'en' ? 'Disclaimer' : '免责声明'}</h3>
          <div className={`rounded-lg p-4 text-left border ${isDark ? 'bg-gray-700 border-gray-600' : 'bg-yellow-50 border-yellow-200'}`}>
            <p className={`text-sm leading-relaxed ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
              {language === 'ko' && '양치 알리미는 치과 진료를 대체할 수 없습니다. 심각한 치아 건강 문제가 감지되었음에도 치과 방문을 무시하기로 선택하셨습니다.'}
              {language === 'en' && 'Brushing Reminder cannot replace professional dental care. You have chosen to ignore the detected serious dental health issue.'}
              {language === 'zh' && '刷牙提醒不能替代专业牙科护理。您已选择忽略检测到的严重牙齿健康问题。'}
            </p>
            <p className={`text-sm font-bold mt-3 ${isDark ? 'text-yellow-400' : 'text-yellow-800'}`}>
              {language === 'ko' && '이로 인해 발생하는 모든 치아 건강 문제에 대해 양치 알리미는 어떠한 책임도 지지 않습니다.'}
              {language === 'en' && 'We are not responsible for any dental health issues arising from this decision.'}
              {language === 'zh' && '由此产生的任何牙齿健康问题我们不承担任何责任。'}
            </p>
          </div>
          <p className={`text-sm mt-4 font-semibold ${isDark ? 'text-gray-200' : 'text-gray-800'}`}>
            {language === 'ko' && '위 내용에 동의하십니까?'}
            {language === 'en' && 'Do you agree to the above?'}
            {language === 'zh' && '您同意上述内容吗？'}
          </p>
        </div>
        <div className="space-y-3">
          <button
            onClick={() => {
              setShowDisclaimer(false);
              handleSurveySubmit();
            }}
            className="w-full bg-yellow-500 text-white font-semibold py-3.5 rounded-xl hover:bg-yellow-600 transition-all"
          >
            {language === 'ko' && '네, 동의합니다'}
            {language === 'en' && 'Yes, I agree'}
            {language === 'zh' && '是的，我同意'}
          </button>
          <button
            onClick={() => {
              setShowDisclaimer(false);
              api.logout().catch(() => {});
              setIsLoggedIn(false);
              setCurrentScreen('login');
              setSurveyCompleted(false);
              setSurveyData({
                lastCheckup: '', brushingFrequency: '', flossing: '',
                sensitivity: '', bleeding: '', painLevel: '0', painLocation: ''
              });
            }}
            className="w-full bg-red-500 text-white font-semibold py-3.5 rounded-xl hover:bg-red-600 transition-all"
          >
            {language === 'ko' && '아니오, 로그아웃'}
            {language === 'en' && 'No, log out'}
            {language === 'zh' && '否，注销'}
          </button>
        </div>
      </div>
    </div>
  );

  const renderSurveyResetConfirm = () => (
    <div className="absolute inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <div className={`${t.modalBg} rounded-2xl p-4 w-full max-h-[90%] overflow-y-auto`}>
        <div className="text-center mb-4">
          <div className="text-4xl mb-3">🔄</div>
          <h3 className={`text-lg font-bold ${t.text} mb-2`}>{L.redoSurvey}</h3>
          <p className={`text-sm ${t.textSecondary}`}>
            {L.redoSurveyConfirm}
          </p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={() => setShowSurveyResetConfirm(false)}
            className="flex-1 bg-gray-500 text-white py-3 rounded-xl hover:bg-gray-600 transition-all font-semibold"
          >
            {L.cancel}
          </button>
          <button
            onClick={() => {
              setSurveyCompleted(false);
              setSurveyData({
                lastCheckup: '', brushingFrequency: '', flossing: '',
                sensitivity: '', bleeding: '', painLevel: '0', painLocation: ''
              });
              setAlarms([]);
              setShowSurveyResetConfirm(false);
              setCurrentScreen('survey');
            }}
            className="flex-1 bg-gradient-to-r from-blue-500 to-purple-600 text-white py-3 rounded-xl hover:shadow-lg transition-all font-semibold"
          >
            {L.confirm}
          </button>
        </div>
      </div>
    </div>
  );

  const renderBottomNav = () => (
    <div className={`sticky bottom-0 left-0 right-0 z-50 ${t.card} border-t ${t.cardBorder}`}>
      <div className="w-full max-w-md mx-auto">
        <div className="flex justify-around items-center h-14">
          <button
            onClick={() => setCurrentScreen('home')}
            className={`flex flex-col items-center justify-center flex-1 h-full transition-all ${
              currentScreen === 'home' ? 'text-blue-600' : 'text-gray-400'
            }`}
          >
            <Home size={18} />
            <span className="text-xs mt-0.5" style={{fontSize: '10px'}}>{L.home}</span>
          </button>
          <button
            onClick={() => setCurrentScreen('dashboard')}
            className={`flex flex-col items-center justify-center flex-1 h-full transition-all ${
              currentScreen === 'dashboard' ? 'text-blue-600' : 'text-gray-400'
            }`}
          >
            <BarChart2 size={18} />
            <span className="text-xs mt-0.5" style={{fontSize: '10px'}}>{L.stats}</span>
          </button>
          <button
            onClick={() => setCurrentScreen('social')}
            className={`flex flex-col items-center justify-center flex-1 h-full transition-all ${
              currentScreen === 'social' ? 'text-blue-600' : 'text-gray-400'
            }`}
          >
            <Video size={18} />
            <span className="text-xs mt-0.5" style={{fontSize: '10px'}}>{L.social}</span>
          </button>
          <button
            onClick={() => setCurrentScreen('rewards')}
            className={`flex flex-col items-center justify-center flex-1 h-full transition-all ${
              currentScreen === 'rewards' ? 'text-blue-600' : 'text-gray-400'
            }`}
          >
            <Gift size={18} />
            <span className="text-xs mt-0.5" style={{fontSize: '10px'}}>{L.rewards}</span>
          </button>
          <button
            onClick={() => setCurrentScreen('settings')}
            className={`flex flex-col items-center justify-center flex-1 h-full transition-all ${
              currentScreen === 'settings' || currentScreen === 'profile' ? 'text-blue-600' : 'text-gray-400'
            }`}
          >
            <Settings size={18} />
            <span className="text-xs mt-0.5" style={{fontSize: '10px'}}>{L.settings}</span>
          </button>
        </div>
      </div>
    </div>
  );

  const renderHelp = () => (
    <div className={`${t.bg} pb-4 min-h-full overflow-hidden`} style={s.bg}>
      <div className="bg-gradient-to-r from-blue-500 to-purple-600 text-white p-6 pt-12 shadow-lg">
        <button
          onClick={() => setCurrentScreen('settings')}
          className="flex items-center gap-2 mb-4 hover:bg-white/20 rounded-lg px-3 py-2 transition-all"
        >
          <ChevronRight size={20} className="rotate-180" />
          {language === 'ko' ? '뒤로가기' : language === 'en' ? 'Back' : '返回'}
        </button>
        <h2 className="text-2xl font-bold">{language === 'ko' ? '도움말 센터' : language === 'en' ? 'Help Center' : '帮助中心'}</h2>
      </div>
      <div className="p-4 space-y-4">
        {[
          { q: language === 'ko' ? '사진 인증은 어떻게 작동하나요?' : language === 'en' ? 'How does photo verification work?' : '照片验证如何工作?', a: language === 'ko' ? '앱이 젖은 칫솔의 사진을 촬영하고 AI가 실시간으로 칫솔질 완료를 확인합니다.' : language === 'en' ? 'The app takes a photo of your wet toothbrush and AI verifies brushing completion in real-time.' : '该应用拍摄湿牙刷的照片，AI实时验证刷牙完成情况。' },
          { q: language === 'ko' ? '알림은 어떻게 생성되나요?' : language === 'en' ? 'How are alarms generated?' : '警报如何生成?', a: language === 'ko' ? '귀하의 설문 응답과 치아 건강에 따라 맞춤형 알림이 자동으로 생성됩니다.' : language === 'en' ? 'Alarms are automatically generated based on your survey responses and dental health profile.' : '根据您的问卷答案和牙齿健康情况自动生成警报。' },
          { q: language === 'ko' ? '포인트를 어떻게 얻나요?' : language === 'en' ? 'How do I earn points?' : '我如何赚取积分?', a: language === 'ko' ? '양치 인증, 포스팅, 스트릭 달성 등 다양한 활동을 통해 포인트를 얻을 수 있습니다.' : language === 'en' ? 'Earn points through brushing verification, posting, streak achievements, and other activities.' : '通过刷牙验证、发帖、连续记录成就等活动赚取积分。' },
          { q: language === 'ko' ? '알림 시간을 변경할 수 있나요?' : language === 'en' ? 'Can I change alarm times?' : '我可以更改警报时间吗?', a: language === 'ko' ? '예, 설정에서 각 알림의 시간을 원하는 대로 변경할 수 있습니다.' : language === 'en' ? 'Yes, you can customize each alarm time in Settings.' : '是的，您可以在设置中自定义每个警报的时间。' },
          { q: language === 'ko' ? 'AI 분석은 어떻게 작동하나요?' : language === 'en' ? 'How does AI analysis work?' : 'AI分析如何工作?', a: language === 'ko' ? 'AI는 칫솔의 습기 정도와 칫솔질 움직임을 분석하여 완료 여부를 판단합니다.' : language === 'en' ? 'AI analyzes toothbrush moisture and brushing movements to determine completion.' : 'AI分析牙刷的湿度和刷牙动作来确定完成情况。' }
        ].map((item, idx) => (
          <details key={idx} className={`${t.card} rounded-lg p-4 cursor-pointer`}>
            <summary className={`font-semibold ${t.text}`}>{item.q}</summary>
            <p className={`mt-3 ${t.textSecondary}`}>{item.a}</p>
          </details>
        ))}
      </div>
    </div>
  );

  const renderCustomerService = () => (
    <div className={`${t.bg} pb-4 min-h-full overflow-hidden`} style={s.bg}>
      <div className="bg-gradient-to-r from-blue-500 to-purple-600 text-white p-6 pt-12 shadow-lg">
        <button
          onClick={() => setCurrentScreen('settings')}
          className="flex items-center gap-2 mb-4 hover:bg-white/20 rounded-lg px-3 py-2 transition-all"
        >
          <ChevronRight size={20} className="rotate-180" />
          {language === 'ko' ? '뒤로가기' : language === 'en' ? 'Back' : '返回'}
        </button>
        <h2 className="text-2xl font-bold">{language === 'ko' ? '고객 지원' : language === 'en' ? 'Customer Support' : '客户支持'}</h2>
      </div>
      <div className="p-4">
        <div className={`${t.card} rounded-xl p-6 space-y-4`}>
          <label className={`block ${t.text} font-semibold`}>{language === 'ko' ? '제목' : language === 'en' ? 'Subject' : '主题'}</label>
          <input
            type="text"
            placeholder={language === 'ko' ? '문의 주제를 입력하세요' : language === 'en' ? 'Enter subject' : '输入主题'}
            className={`w-full p-3 rounded-lg ${t.input} border`}
          />
          <label className={`block ${t.text} font-semibold mt-4`}>{language === 'ko' ? '메시지' : language === 'en' ? 'Message' : '消息'}</label>
          <textarea
            placeholder={language === 'ko' ? '메시지를 입력하세요' : language === 'en' ? 'Enter your message' : '输入您的消息'}
            className={`w-full p-3 rounded-lg ${t.input} border h-32`}
          />
          <button
            onClick={() => alert(language === 'ko' ? '메시지가 전송되었습니다!' : language === 'en' ? 'Message sent!' : '消息已发送!')}
            className="w-full bg-blue-500 text-white py-3 rounded-lg hover:bg-blue-600 transition-all font-semibold"
          >
            {language === 'ko' ? '보내기' : language === 'en' ? 'Send' : '发送'}
          </button>
        </div>
      </div>
    </div>
  );

  const renderPasswordModal = () => (
    <div className="absolute inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <div className={`${t.modalBg} rounded-2xl p-4 w-full max-h-[90%] overflow-y-auto`}>
        <h3 className={`text-xl font-bold mb-4 ${t.text}`}>{language === 'ko' ? '비밀번호 변경' : language === 'en' ? 'Change Password' : '更改密码'}</h3>
        <div className="space-y-4">
          <input
            type="password"
            placeholder={language === 'ko' ? '현재 비밀번호' : language === 'en' ? 'Current Password' : '当前密码'}
            className={`w-full p-3 rounded-lg ${t.input} border`}
          />
          <input
            type="password"
            placeholder={language === 'ko' ? '새 비밀번호' : language === 'en' ? 'New Password' : '新密码'}
            className={`w-full p-3 rounded-lg ${t.input} border`}
          />
          <input
            type="password"
            placeholder={language === 'ko' ? '비밀번호 확인' : language === 'en' ? 'Confirm Password' : '确认密码'}
            className={`w-full p-3 rounded-lg ${t.input} border`}
          />
          <div className="flex gap-2 pt-4">
            <button
              onClick={() => setShowPasswordModal(false)}
              className={`flex-1 py-2 rounded-lg font-semibold ${isDark ? 'bg-gray-700 text-gray-200' : 'bg-gray-200 text-gray-700'}`}
            >
              {language === 'ko' ? '취소' : language === 'en' ? 'Cancel' : '取消'}
            </button>
            <button
              onClick={() => {
                setShowPasswordModal(false);
                alert(language === 'ko' ? '비밀번호가 변경되었습니다!' : language === 'en' ? 'Password changed successfully!' : '密码已成功更改!');
              }}
              className="flex-1 bg-blue-500 text-white py-2 rounded-lg hover:bg-blue-600 transition-all font-semibold"
            >
              {language === 'ko' ? '저장' : language === 'en' ? 'Save' : '保存'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  const renderEmailModal = () => (
    <div className="absolute inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <div className={`${t.modalBg} rounded-2xl p-4 w-full max-h-[90%] overflow-y-auto`}>
        <h3 className={`text-xl font-bold mb-4 ${t.text}`}>{language === 'ko' ? '이메일 설정' : language === 'en' ? 'Email Settings' : '电子邮件设置'}</h3>
        <div className="space-y-4">
          <div>
            <label className={`block text-sm ${t.textSecondary} mb-1`}>{language === 'ko' ? '현재 이메일' : language === 'en' ? 'Current Email' : '当前电子邮件'}</label>
            <input
              type="email"
              value={profile.email}
              disabled
              className={`w-full p-3 rounded-lg ${t.input} border opacity-50`}
            />
          </div>
          <input
            type="email"
            placeholder={language === 'ko' ? '새 이메일' : language === 'en' ? 'New Email' : '新电子邮件'}
            className={`w-full p-3 rounded-lg ${t.input} border`}
          />
          <div className="flex gap-2 pt-4">
            <button
              onClick={() => setShowEmailModal(false)}
              className={`flex-1 py-2 rounded-lg font-semibold ${isDark ? 'bg-gray-700 text-gray-200' : 'bg-gray-200 text-gray-700'}`}
            >
              {language === 'ko' ? '취소' : language === 'en' ? 'Cancel' : '取消'}
            </button>
            <button
              onClick={() => {
                setShowEmailModal(false);
                alert(language === 'ko' ? '이메일이 업데이트되었습니다!' : language === 'en' ? 'Email updated successfully!' : '电子邮件已成功更新!');
              }}
              className="flex-1 bg-blue-500 text-white py-2 rounded-lg hover:bg-blue-600 transition-all font-semibold"
            >
              {language === 'ko' ? '저장' : language === 'en' ? 'Save' : '保存'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  const renderAppInfoModal = () => (
    <div className="absolute inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <div className={`${t.modalBg} rounded-2xl p-4 w-full max-h-[90%] overflow-y-auto`}>
        <div className="text-center mb-6">
          <div className="text-5xl mb-4">🦷</div>
          <h3 className={`text-2xl font-bold ${t.text}`}>{language === 'ko' ? '치카치카' : language === 'en' ? 'Chika Chika' : '刷牙提醒'}</h3>
          <p className={`${t.textSecondary}`}>{language === 'ko' ? '버전 1.0.0' : language === 'en' ? 'Version 1.0.0' : '版本 1.0.0'}</p>
        </div>
        <div className={`${isDark ? 'bg-gray-700' : 'bg-gray-50'} rounded-lg p-4 space-y-3 mb-6`}>
          <div>
            <p className={`text-sm ${t.textSecondary}`}>{language === 'ko' ? '개발자' : language === 'en' ? 'Developer' : '开发者'}</p>
            <p className={t.text}>{language === 'ko' ? 'Allimi Labs' : language === 'en' ? 'Allimi Labs' : 'Allimi Labs'}</p>
          </div>
          <div>
            <p className={`text-sm ${t.textSecondary}`}>{language === 'ko' ? '설명' : language === 'en' ? 'Description' : '描述'}</p>
            <p className={t.text}>{language === 'ko' ? 'AI 기반 스마트 양치 습관 관리 앱' : language === 'en' ? 'AI-powered smart brushing habit management app' : '基于AI的智能刷牙习惯管理应用'}</p>
          </div>
        </div>
        <button
          onClick={() => setShowAppInfoModal(false)}
          className="w-full bg-blue-500 text-white py-3 rounded-lg hover:bg-blue-600 transition-all font-semibold"
        >
          {language === 'ko' ? '닫기' : language === 'en' ? 'Close' : '关闭'}
        </button>
      </div>
    </div>
  );

  const renderPurchaseModal = () => (
    showPurchaseModal && (
      <div className="absolute inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
        <div className={`${t.modalBg} rounded-2xl p-4 w-full max-h-[90%] overflow-y-auto`}>
          <h3 className={`text-xl font-bold mb-4 ${t.text}`}>{language === 'ko' ? '상품 구매' : language === 'en' ? 'Purchase Product' : '购买产品'}</h3>
          <div className="mb-6">
            <p className={`${t.textSecondary} mb-2`}>{showPurchaseModal.name}</p>
            <p className="text-2xl font-bold text-blue-600 mb-4">{showPurchaseModal.price.toLocaleString()}P</p>
            <p className={t.text}>{language === 'ko' ? `${showPurchaseModal.price.toLocaleString()}포인트로 이 상품을 구매하시겠습니까?` : language === 'en' ? `Purchase this item for ${showPurchaseModal.price.toLocaleString()} points?` : `用${showPurchaseModal.price.toLocaleString()}积分购买此商品?`}</p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setShowPurchaseModal(null)}
              className={`flex-1 py-2 rounded-lg font-semibold ${isDark ? 'bg-gray-700 text-gray-200' : 'bg-gray-200 text-gray-700'}`}
            >
              {language === 'ko' ? '취소' : language === 'en' ? 'Cancel' : '取消'}
            </button>
            <button
              onClick={async () => {
                try {
                  await api.purchase(showPurchaseModal.id, true, language);
                  await refreshPoints();
                  setShowPurchaseModal(null);
                  alert(language === 'ko' ? '주문이 완료되었습니다!' : language === 'en' ? 'Order placed!' : '订单已提交!');
                } catch (e) {
                  alert(language === 'ko' ? '포인트가 부족합니다' : language === 'en' ? 'Insufficient points' : '积分不足');
                }
              }}
              className="flex-1 bg-blue-500 text-white py-2 rounded-lg hover:bg-blue-600 transition-all font-semibold"
            >
              {language === 'ko' ? '구매' : language === 'en' ? 'Buy' : '购买'}
            </button>
          </div>
        </div>
      </div>
    )
  );

  const renderShareModal = () => (
    showShareModal && (
      <div className="absolute inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
        <div className={`${t.modalBg} rounded-2xl p-4 w-full max-h-[90%] overflow-y-auto`}>
          <h3 className={`text-xl font-bold mb-4 ${t.text}`}>{language === 'ko' ? '공유하기' : language === 'en' ? 'Share' : '分享'}</h3>
          <div className="space-y-3 mb-6">
            <button
              onClick={() => {
                alert(language === 'ko' ? '링크가 복사되었습니다!' : language === 'en' ? 'Link copied!' : '链接已复制!');
                setShowShareModal(null);
              }}
              className={`w-full p-3 rounded-lg text-left font-semibold ${isDark ? 'bg-gray-700 text-gray-200 hover:bg-gray-600' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
            >
              {language === 'ko' ? '링크 복사' : language === 'en' ? 'Copy Link' : '复制链接'}
            </button>
            <button
              onClick={() => {
                alert(language === 'ko' ? '소셜 미디어로 공유되었습니다!' : language === 'en' ? 'Shared to social media!' : '已分享到社交媒体!');
                setShowShareModal(null);
              }}
              className="w-full p-3 rounded-lg text-left font-semibold bg-blue-500 text-white hover:bg-blue-600"
            >
              {language === 'ko' ? '소셜 미디어 공유' : language === 'en' ? 'Share to Social' : '分享到社交媒体'}
            </button>
          </div>
          <button
            onClick={() => setShowShareModal(null)}
            className={`w-full py-2 rounded-lg font-semibold ${isDark ? 'bg-gray-700 text-gray-200' : 'bg-gray-200 text-gray-700'}`}
          >
            {language === 'ko' ? '닫기' : language === 'en' ? 'Close' : '关闭'}
          </button>
        </div>
      </div>
    )
  );

  const renderVideoModal = () => (
    showVideoModal && (
      <div className="absolute inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
        <div className={`${t.modalBg} rounded-2xl p-4 w-full max-h-[90%] overflow-y-auto`}>
          <h3 className={`text-xl font-bold mb-4 ${t.text}`}>
            {showVideoModal.platform === 'article'
              ? (language === 'ko' ? '아티클' : language === 'en' ? 'Article' : '文章')
              : (language === 'ko' ? '영상 재생' : language === 'en' ? 'Playing Video' : '播放视频')
            }
          </h3>

          {/* YouTube embed */}
          {showVideoModal.platform === 'youtube' && showVideoModal.embed_url ? (
            <div className="relative w-full mb-4 rounded-lg overflow-hidden" style={{ paddingBottom: '56.25%' }}>
              <iframe
                src={showVideoModal.embed_url}
                className="absolute inset-0 w-full h-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                title={showVideoModal.title}
              />
            </div>
          ) : showVideoModal.platform === 'article' ? (
            // Article preview
            <div className={`rounded-lg p-4 mb-4 ${isDark ? 'bg-gray-700' : 'bg-gray-100'}`}>
              {showVideoModal.thumbnail && showVideoModal.thumbnail.startsWith('http') && (
                <img src={showVideoModal.thumbnail} alt="" className="w-full h-32 object-cover rounded-lg mb-3" />
              )}
              {showVideoModal.description && (
                <p className={`text-sm ${t.textSecondary}`}>{showVideoModal.description}</p>
              )}
            </div>
          ) : (
            // Fallback thumbnail
            <div className={`rounded-lg h-48 flex items-center justify-center mb-4 ${isDark ? 'bg-gray-700' : 'bg-gradient-to-br from-gray-200 to-gray-300'}`}>
              {showVideoModal.thumbnail && showVideoModal.thumbnail.startsWith('http') ? (
                <img src={showVideoModal.thumbnail} alt={showVideoModal.title} className="w-full h-full object-cover rounded-lg" />
              ) : (
                <div className="text-6xl">{showVideoModal.platform === 'tiktok' ? '📱' : '🎥'}</div>
              )}
            </div>
          )}

          <p className={`${t.text} mb-1 font-semibold text-sm`}>{showVideoModal.title}</p>
          {showVideoModal.author && <p className={`${t.textSecondary} text-xs mb-1`}>{showVideoModal.author}</p>}
          {showVideoModal.views && <p className={`${t.textSecondary} text-xs mb-4`}>{showVideoModal.views} views</p>}

          {/* Open in browser for non-YouTube or article */}
          {showVideoModal.source_url && (
            <a
              href={showVideoModal.source_url}
              target="_blank"
              rel="noopener noreferrer"
              className={`w-full mb-2 py-2 rounded-lg font-semibold flex items-center justify-center gap-2 ${isDark ? 'bg-gray-700 text-gray-200 hover:bg-gray-600' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
            >
              <ExternalLink size={16} />
              {showVideoModal.platform === 'article'
                ? (language === 'ko' ? '원문 읽기' : language === 'en' ? 'Read Full Article' : '阅读全文')
                : (language === 'ko' ? '브라우저에서 열기' : language === 'en' ? 'Open in Browser' : '在浏览器中打开')
              }
            </a>
          )}

          <button
            onClick={async () => {
              try {
                if (showVideoModal.id) {
                  await api.watchVideo(showVideoModal.id, language);
                  await refreshPoints();
                }
                setShowVideoModal(null);
                if (showVideoModal.id) {
                  alert(language === 'ko' ? '+2P 획득!' : language === 'en' ? '+2P earned!' : '获得+2P!');
                }
              } catch (e) { setShowVideoModal(null); }
            }}
            className="w-full bg-blue-500 text-white py-3 rounded-lg hover:bg-blue-600 transition-all font-semibold mb-2"
          >
            {showVideoModal.platform === 'article'
              ? (language === 'ko' ? '읽기 완료' : language === 'en' ? 'Done Reading' : '完成阅读')
              : (language === 'ko' ? '시청 완료' : language === 'en' ? 'Done Watching' : '完成观看')
            }
          </button>
          <button
            onClick={() => setShowVideoModal(null)}
            className={`w-full py-2 rounded-lg font-semibold ${isDark ? 'bg-gray-700 text-gray-200' : 'bg-gray-200 text-gray-700'}`}
          >
            {language === 'ko' ? '닫기' : language === 'en' ? 'Close' : '关闭'}
          </button>
        </div>
      </div>
    )
  );

  return (
    <>
      {isDark && (
        <style>{`
          .bg-gray-50 { background-color: #111827 !important; }
          .bg-white { background-color: #1f2937 !important; }
          .bg-gray-100 { background-color: #1f2937 !important; }
          .bg-gray-200 { background-color: #374151 !important; }
          .text-gray-800 { color: #f3f4f6 !important; }
          .text-gray-700 { color: #e5e7eb !important; }
          .text-gray-600 { color: #9ca3af !important; }
          .text-gray-900 { color: #f9fafb !important; }
          .border-gray-200 { border-color: #374151 !important; }
          .border-gray-300 { border-color: #4b5563 !important; }
          .border-gray-100 { border-color: #374151 !important; }
          .hover\\:bg-gray-50:hover { background-color: #374151 !important; }
          .hover\\:bg-gray-100:hover { background-color: #374151 !important; }
          .active\\:bg-gray-100:active { background-color: #374151 !important; }
          .divide-y > :not(:first-child) { border-color: #374151 !important; }
          .shadow-md { box-shadow: 0 4px 6px -1px rgba(0,0,0,0.3) !important; }
          .shadow-lg { box-shadow: 0 10px 15px -3px rgba(0,0,0,0.3) !important; }
          input, select, textarea { background-color: #374151 !important; border-color: #4b5563 !important; color: #f3f4f6 !important; }
          input::placeholder, textarea::placeholder { color: #9ca3af !important; }
          .border-t.border-gray-200 { border-color: #374151 !important; }
        `}</style>
      )}
      <div className={`w-full relative overflow-hidden`} style={isDark ? {backgroundColor: '#1f2937', height: '100%'} : {backgroundColor: '#ffffff', height: '100%'}}>
        {/* Scrollable content area */}
        <div>
          {!isLoggedIn && currentScreen === 'login' && renderLogin()}
          {isLoggedIn && currentScreen === 'survey' && renderSurvey()}
          {isLoggedIn && currentScreen === 'home' && renderHome()}
          {isLoggedIn && currentScreen === 'dashboard' && renderDashboard()}
          {isLoggedIn && currentScreen === 'alarms' && renderAlarms()}
          {isLoggedIn && currentScreen === 'appointments' && renderAppointments()}
          {isLoggedIn && currentScreen === 'shop' && renderShop()}
          {isLoggedIn && currentScreen === 'rewards' && renderRewards()}
          {isLoggedIn && currentScreen === 'social' && renderSocial()}
          {isLoggedIn && currentScreen === 'settings' && renderSettings()}
          {isLoggedIn && currentScreen === 'profile' && renderProfile()}
          {isLoggedIn && currentScreen === 'help' && renderHelp()}
          {isLoggedIn && currentScreen === 'customerService' && renderCustomerService()}
          {/* Modals inside scroll area */}
          {showPhotoModal && renderPhotoModal()}
          {showUploadModal && renderUploadModal()}
          {showDentalWarning && renderDentalWarning()}
          {showDisclaimer && renderDisclaimer()}
          {showSurveyResetConfirm && renderSurveyResetConfirm()}
          {showPasswordModal && renderPasswordModal()}
          {showEmailModal && renderEmailModal()}
          {showAppInfoModal && renderAppInfoModal()}
          {renderPurchaseModal()}
          {renderShareModal()}
          {renderVideoModal()}
        </div>
        {/* Bottom nav - separate div, stays fixed at bottom */}
        {isLoggedIn && renderBottomNav()}
      </div>
    </>
  );
}
