import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seeding database...\n");

  // Clean existing data
  await prisma.reaction.deleteMany();
  await prisma.message.deleteMany();
  await prisma.channelMember.deleteMany();
  await prisma.dmParticipant.deleteMany();
  await prisma.directMsg.deleteMany();
  await prisma.channel.deleteMany();
  await prisma.user.deleteMany();

  const password = await bcrypt.hash("password123", 12);

  // Create users
  const alice = await prisma.user.create({
    data: { name: "Alice Chen", email: "alice@demo.com", password, status: "online" },
  });
  const bob = await prisma.user.create({
    data: { name: "Bob Martinez", email: "bob@demo.com", password, status: "online" },
  });
  const carol = await prisma.user.create({
    data: { name: "Carol Williams", email: "carol@demo.com", password, status: "away" },
  });
  const dave = await prisma.user.create({
    data: { name: "Dave Kim", email: "dave@demo.com", password, status: "online" },
  });
  const eve = await prisma.user.create({
    data: { name: "Eve Johnson", email: "eve@demo.com", password, status: "dnd" },
  });
  const frank = await prisma.user.create({
    data: { name: "Frank Thompson", email: "frank@demo.com", password, status: "offline" },
  });

  const users = [alice, bob, carol, dave, eve, frank];
  console.log(`✅ Created ${users.length} users`);

  // Create channels
  const general = await prisma.channel.create({
    data: { name: "general", description: "Company-wide announcements and general discussion" },
  });
  const random = await prisma.channel.create({
    data: { name: "random", description: "Non-work banter and water cooler chat" },
  });
  const engineering = await prisma.channel.create({
    data: { name: "engineering", description: "Engineering discussions, code reviews, and technical debates" },
  });
  const design = await prisma.channel.create({
    data: { name: "design", description: "Design reviews, UI/UX discussions, and design system updates" },
  });
  const product = await prisma.channel.create({
    data: { name: "product", description: "Product roadmap, feature planning, and user feedback" },
  });
  const shipped = await prisma.channel.create({
    data: { name: "shipped", description: "Celebrate launches and shipped features 🚀" },
  });

  const allChannels = [general, random, engineering, design, product, shipped];
  console.log(`✅ Created ${allChannels.length} channels`);

  // Add all users to general and random
  for (const user of users) {
    await prisma.channelMember.create({ data: { userId: user.id, channelId: general.id } });
    await prisma.channelMember.create({ data: { userId: user.id, channelId: random.id } });
  }

  // Add specific users to other channels
  for (const user of [alice, bob, dave]) {
    await prisma.channelMember.create({ data: { userId: user.id, channelId: engineering.id } });
  }
  for (const user of [alice, carol, eve]) {
    await prisma.channelMember.create({ data: { userId: user.id, channelId: design.id } });
  }
  for (const user of [alice, bob, carol, dave]) {
    await prisma.channelMember.create({ data: { userId: user.id, channelId: product.id } });
  }
  for (const user of users) {
    await prisma.channelMember.create({ data: { userId: user.id, channelId: shipped.id } });
  }

  // Seed messages in #general
  const generalMessages = [
    { userId: alice.id, content: "Good morning team! 🌅 Hope everyone had a great weekend.", offset: -180 },
    { userId: bob.id, content: "Morning Alice! Yeah it was great. Ready to crush this week 💪", offset: -178 },
    { userId: carol.id, content: "Quick reminder: all-hands meeting at 2pm today. Don't forget!", offset: -170 },
    { userId: dave.id, content: "Thanks for the heads up Carol. What's on the agenda?", offset: -165 },
    { userId: carol.id, content: "Product roadmap review, Q2 planning, and some exciting announcements from leadership", offset: -163 },
    { userId: eve.id, content: "Looking forward to it! Also, has anyone seen the new design system updates?", offset: -150 },
    { userId: alice.id, content: "Yes! The new component library is looking amazing. Great work design team 🎨", offset: -145 },
    { userId: frank.id, content: "Just wrapped up the performance audit. Our page load time dropped by 40%! 🚀", offset: -120 },
    { userId: bob.id, content: "That's incredible Frank! What was the main bottleneck?", offset: -118 },
    { userId: frank.id, content: "Mostly lazy loading images and code splitting the main bundle. Also switched to server components where possible.", offset: -115 },
    { userId: dave.id, content: "Nice work! We should document those optimizations for the engineering wiki", offset: -110 },
    { userId: alice.id, content: "Agreed. Let's add it to the sprint backlog. Frank, can you write up a quick summary?", offset: -105 },
    { userId: frank.id, content: "On it! Should have it done by end of day ✅", offset: -100 },
  ];

  for (const msg of generalMessages) {
    const date = new Date();
    date.setMinutes(date.getMinutes() + msg.offset);
    await prisma.message.create({
      data: { content: msg.content, userId: msg.userId, channelId: general.id, createdAt: date },
    });
  }

  // Seed messages in #engineering
  const engMessages = [
    { userId: alice.id, content: "Has anyone tried the new React Server Components pattern with streaming?", offset: -200 },
    { userId: bob.id, content: "Yes! It's a game changer for data fetching. No more waterfall requests.", offset: -195 },
    { userId: dave.id, content: "I wrote a POC yesterday. The UX improvement is noticeable especially on slower connections.", offset: -190 },
    { userId: alice.id, content: "Can you share the PR? Would love to review it.", offset: -185 },
    { userId: dave.id, content: "Sure! PR #342 - it's still draft but the core pattern is there. Looking for feedback on the error boundary approach.", offset: -183 },
    { userId: bob.id, content: "Just left some comments. The suspense boundaries look good but we might want to add a fallback timeout.", offset: -160 },
    { userId: dave.id, content: "Good catch Bob! Updated. Also added a skeleton loader for the transition state.", offset: -150 },
    { userId: alice.id, content: "This is shipping to staging today. Let's monitor performance metrics over the next 48hrs before going to prod.", offset: -130 },
  ];

  for (const msg of engMessages) {
    const date = new Date();
    date.setMinutes(date.getMinutes() + msg.offset);
    await prisma.message.create({
      data: { content: msg.content, userId: msg.userId, channelId: engineering.id, createdAt: date },
    });
  }

  // Seed messages in #random
  const randomMessages = [
    { userId: carol.id, content: "Anyone want to grab lunch today? Trying that new Thai place on 5th 🍜", offset: -250 },
    { userId: eve.id, content: "I'm in! Their pad see ew is supposed to be amazing", offset: -245 },
    { userId: bob.id, content: "Count me in. 12:30 work for everyone?", offset: -240 },
    { userId: dave.id, content: "Can't make it today but definitely next time!", offset: -235 },
    { userId: frank.id, content: "Fun fact: did you know that the average person spends 2 weeks of their life waiting for traffic lights to change? 🚦", offset: -200 },
    { userId: alice.id, content: "That's... both interesting and slightly depressing 😂", offset: -195 },
    { userId: bob.id, content: "Speaking of time — who's joining the company hackathon next month?", offset: -150 },
    { userId: dave.id, content: "Already signed up! My team is building an AI-powered code reviewer", offset: -145 },
    { userId: eve.id, content: "That sounds awesome. We're doing a real-time collaboration tool inspired by Figma", offset: -140 },
    { userId: carol.id, content: "Love it! May the best team win 🏆", offset: -135 },
  ];

  for (const msg of randomMessages) {
    const date = new Date();
    date.setMinutes(date.getMinutes() + msg.offset);
    await prisma.message.create({
      data: { content: msg.content, userId: msg.userId, channelId: random.id, createdAt: date },
    });
  }

  // Seed messages in #shipped
  const shippedMessages = [
    { userId: alice.id, content: "🚀 **Just shipped: Dark mode v2!** Complete overhaul of our theming system with 12 new color schemes, proper WCAG AA contrast ratios, and automatic system preference detection. Great collab between design and engineering!", offset: -300 },
    { userId: bob.id, content: "🎉 **Deployed: Real-time notifications** Push notifications are now live across web and mobile. Users can customize notification preferences per channel. Huge shoutout to Dave for the WebSocket architecture!", offset: -250 },
    { userId: carol.id, content: "This is beautiful work everyone! The feedback from beta users has been overwhelmingly positive 🙌", offset: -245 },
    { userId: dave.id, content: "🚀 **Shipped: Search v3** Full-text search with typo tolerance, filters, and instant results. Uses our new Rust-based indexing engine. 10x faster than v2!", offset: -200 },
  ];

  for (const msg of shippedMessages) {
    const date = new Date();
    date.setMinutes(date.getMinutes() + msg.offset);
    await prisma.message.create({
      data: { content: msg.content, userId: msg.userId, channelId: shipped.id, createdAt: date },
    });
  }

  // Add some reactions
  const allMessages = await prisma.message.findMany({ take: 20, orderBy: { createdAt: "desc" } });
  const emojis = ["👍", "❤️", "🔥", "🚀", "🎉", "✅", "👀"];

  for (const msg of allMessages.slice(0, 10)) {
    const numReactions = Math.floor(Math.random() * 4) + 1;
    const usedEmojis = new Set<string>();
    const usedUsers = new Set<string>();

    for (let i = 0; i < numReactions; i++) {
      const emoji = emojis[Math.floor(Math.random() * emojis.length)];
      const user = users[Math.floor(Math.random() * users.length)];
      const key = `${user.id}-${emoji}`;

      if (usedEmojis.has(key) || usedUsers.has(`${msg.id}-${user.id}-${emoji}`)) continue;
      usedEmojis.add(key);
      usedUsers.add(`${msg.id}-${user.id}-${emoji}`);

      try {
        await prisma.reaction.create({
          data: { emoji, userId: user.id, messageId: msg.id },
        });
      } catch {
        // Skip duplicate reactions
      }
    }
  }

  // Add some thread replies
  const threadableMessages = await prisma.message.findMany({
    where: { channelId: general.id, parentId: null },
    take: 3,
    orderBy: { createdAt: "desc" },
  });

  if (threadableMessages[0]) {
    const parent = threadableMessages[0];
    const date = new Date(parent.createdAt);
    date.setMinutes(date.getMinutes() + 5);

    await prisma.message.create({
      data: {
        content: "Great work! Can you share more details on the methodology?",
        userId: bob.id,
        channelId: general.id,
        parentId: parent.id,
        createdAt: date,
      },
    });

    date.setMinutes(date.getMinutes() + 3);
    await prisma.message.create({
      data: {
        content: "Sure! I'll put together a detailed write-up with benchmarks and screenshots.",
        userId: frank.id,
        channelId: general.id,
        parentId: parent.id,
        createdAt: date,
      },
    });

    date.setMinutes(date.getMinutes() + 2);
    await prisma.message.create({
      data: {
        content: "Would be great to see the before/after lighthouse scores too 📊",
        userId: alice.id,
        channelId: general.id,
        parentId: parent.id,
        createdAt: date,
      },
    });
  }

  // Create a DM between Alice and Bob
  const dm = await prisma.directMsg.create({
    data: {
      participants: {
        createMany: {
          data: [{ userId: alice.id }, { userId: bob.id }],
        },
      },
    },
  });

  const dmMessages = [
    { userId: alice.id, content: "Hey Bob, did you get a chance to look at the architecture doc?", offset: -100 },
    { userId: bob.id, content: "Yes! I think the microservices approach makes sense. Had a few questions about the auth layer though.", offset: -95 },
    { userId: alice.id, content: "Sure, what's on your mind?", offset: -90 },
    { userId: bob.id, content: "Should we use JWT or session-based auth? JWT is simpler but sessions give us better revocation control.", offset: -85 },
    { userId: alice.id, content: "Good point. Let's go with JWT for the MVP and add a token blocklist for revocation. We can migrate to sessions later if needed.", offset: -80 },
    { userId: bob.id, content: "Sounds like a plan! I'll update the RFC. 👍", offset: -75 },
  ];

  for (const msg of dmMessages) {
    const date = new Date();
    date.setMinutes(date.getMinutes() + msg.offset);
    await prisma.message.create({
      data: { content: msg.content, userId: msg.userId, dmId: dm.id, createdAt: date },
    });
  }

  console.log(`✅ Seeded messages and reactions`);
  console.log(`✅ Created DM between Alice and Bob`);
  console.log("\n🎉 Seeding complete!\n");
  console.log("Demo accounts:");
  console.log("  📧 alice@demo.com / password123");
  console.log("  📧 bob@demo.com / password123");
  console.log("  📧 carol@demo.com / password123");
  console.log("  📧 dave@demo.com / password123");
  console.log("  📧 eve@demo.com / password123");
  console.log("  📧 frank@demo.com / password123");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
