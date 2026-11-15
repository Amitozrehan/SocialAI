export const initialHistory = [
  {
    id: 'hist-1',
    date: '2026-07-30 14:30',
    topic: 'AI Automation for Small Businesses',
    audience: 'Business Owners',
    tone: 'Professional',
    status: 'Completed',
    platforms: ['Instagram', 'Facebook'],
    generatedContent: {
      instagramCaption: "🚀 Streamline your operations with AI automation! From customer support to inventory management, small businesses are saving 15+ hours weekly. Tap into smart workflows today. \n\n#SmallBusiness #AI #Automation #BusinessGrowth",
      facebookPost: "Did you know 68% of small business owners spend over 10 hours a week on repetitive tasks? 🤖 AI tools can automate client bookings, follow-up emails, and invoicing automatically. Give yourself time back to focus on expansion!",
      hashtags: "#AI #Automation #SmallBusiness #TechTrends #SaaS #Productivity #Innovation #BusinessStrategy #FutureOfWork",
      imagePrompt: "Photorealistic image of a sleek modern home office setup with holographic AI workflow diagrams, vibrant blue ambient lighting, minimalist workspace, 8k resolution, cinematic lighting.",
      imageUrl: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800&auto=format&fit=crop&q=80",
      seoKeywords: "small business AI tools, workflow automation 2026, business process efficiency, automated lead response",
      cta: "👉 Click the link in bio to download our free AI Automation Checklist for 2026!"
    }
  },
  {
    id: 'hist-2',
    date: '2026-07-29 11:15',
    topic: 'Modern Web Development with React 19',
    audience: 'Developers',
    tone: 'Educational',
    status: 'Completed',
    platforms: ['Instagram', 'Facebook'],
    generatedContent: {
      instagramCaption: "💻 React 19 brings Server Actions, Actions Hook, and automatic memoization! Swipe to see the biggest changes simplify developer workflows. #ReactJS #WebDev #Coding",
      facebookPost: "Calling all frontend developers! React 19 is officially here. Say goodbye to manual memoization and complicated form state handling. Read our comprehensive code breakdown on the blog!",
      hashtags: "#ReactJS #JavaScript #WebDevelopment #Frontend #Coding #Developer #TechUpdate #SoftwareEngineering",
      imagePrompt: "Clean 3D neon isometric illustration of React logo surrounded by futuristic floating code blocks, glowing dark background, indigo and cyan gradient lighting.",
      imageUrl: "https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=800&auto=format&fit=crop&q=80",
      seoKeywords: "React 19 tutorial, React compiler, React Actions hook, modern frontend architecture",
      cta: "🔥 Star our GitHub repo to stay updated with production-ready React starter templates!"
    }
  },
  {
    id: 'hist-3',
    date: '2026-07-28 09:40',
    topic: 'Healthy Eating for Busy Parents',
    audience: 'Parents',
    tone: 'Friendly',
    status: 'Completed',
    platforms: ['Instagram', 'Facebook'],
    generatedContent: {
      instagramCaption: "🥗 Meal prepping shouldn't take your entire Sunday! Here are 5 quick, 20-minute dinner ideas that the whole family will love. Save this post for your next grocery run! ✨\n\n#HealthyParents #QuickMeals #FamilyDinner #NutritionTips",
      facebookPost: "Hey super-parents! 🥑 Weeknights get crazy, but healthy dinners don't have to be complicated. What's your go-to 15-minute meal when time is tight? Share your recipe below!",
      hashtags: "#ParentingHack #MealPrep #HealthyFamily #QuickRecipes #ParentLife #Wellness",
      imagePrompt: "Warm bright kitchen counter with colorful fresh vegetables, meal prep glass containers, cozy natural morning sunlight, depth of field.",
      imageUrl: "https://images.unsplash.com/photo-1498837167922-ddd27525d352?w=800&auto=format&fit=crop&q=80",
      seoKeywords: "quick family dinners, healthy meal prep parents, 20 minute healthy recipes",
      cta: "❤️ Save this post and tag a fellow parent who needs quick dinner inspiration!"
    }
  }
];

export const dashboardMetrics = {
  totalGenerations: 1248,
  emailsSent: 342,
  mostUsedTone: 'Professional',
  mostUsedAudience: 'Business Owners',
  monthlyGenerations: [
    { month: 'Jan', generations: 70, instagram: 40, facebook: 30 },
    { month: 'Feb', generations: 105, instagram: 65, facebook: 40 },
    { month: 'Mar', generations: 140, instagram: 80, facebook: 60 },
    { month: 'Apr', generations: 170, instagram: 100, facebook: 70 },
    { month: 'May', generations: 160, instagram: 90, facebook: 70 },
    { month: 'Jun', generations: 230, instagram: 130, facebook: 100 },
    { month: 'Jul', generations: 320, instagram: 180, facebook: 140 },
  ],
  toneDistribution: [
    { name: 'Professional', value: 45, color: '#2563EB' },
    { name: 'Educational', value: 25, color: '#0EA5E9' },
    { name: 'Friendly', value: 15, color: '#10B981' },
    { name: 'Promotional', value: 10, color: '#F59E0B' },
    { name: 'Funny', value: 5, color: '#EC4899' },
  ],
  platformDistribution: [
    { name: 'Instagram', value: 60, color: '#E4405F' },
    { name: 'Facebook', value: 40, color: '#1877F2' },
  ]
};

export const defaultSettings = {
  theme: 'system',
  language: 'English (US)',
  preferredModel: 'GPT-4o (Recommended)',
  webhookUrl: 'http://localhost:5678/webhook-test/AI-Social-Media-Content-Generator',
  publishWebhookUrl: 'http://localhost:5678/webhook-test/content%20publisher',
  emailNotifications: true,
  autoSaveHistory: true,
  defaultTone: 'Professional',
  defaultAudience: 'Business Owners',
  cloudinaryCloudName: '',
  cloudinaryUploadPreset: '',
};
