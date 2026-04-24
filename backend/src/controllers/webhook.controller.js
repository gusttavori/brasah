import prisma from '../prisma.js';
import bcrypt from 'bcryptjs';

// Random password generator for newly invited users
const generateRandomPassword = () => Math.random().toString(36).slice(-8) + Math.random().toString(36).slice(-8);

export const handleKiwifyPayment = async (req, res) => {
  try {
    // 1. Validate Request Signature
    // Kiwify usually passes a token via query string like ?token=YOUR_WEBHOOK_SECRET
    // The precise validation depends on your exact Kiwify settings, but here we secure it via .env
    const { token } = req.query;
    
    if (token !== process.env.KIWIFY_WEBHOOK_TOKEN) {
      console.error('Unauthorized Kiwify Webhook attempted.');
      return res.status(401).json({ error: 'Unauthorized webhook request' });
    }

    // 2. Extract Data from Payload
    // Based on typical Kiwify payload standard structure
    const { order_status, Customer, Product } = req.body;

    // Ignore anything that isn't paid/approved immediately, returning 200 so Kiwify stops trying
    if (order_status !== 'paid' && order_status !== 'approved') {
      return res.status(200).json({ message: `Ignored status: ${order_status}` });
    }

    const email = Customer?.email;
    const incomingProductId = Product?.product_id;

    if (!email || !incomingProductId) {
      return res.status(400).json({ error: 'Missing required customer email or product_id payload' });
    }

    // Note: In a real system, you must map the Kiwify product_id to your internal Course ID.
    // For this boilerplate, we'll try to find a course where the ID matches exactly, 
    // or you could add an "externalId" field to the Course model and search by that.
    const course = await prisma.course.findFirst({
      where: {
         id: incomingProductId // Change this to your mapped field if necessary
      }
    });

    if (!course) {
      return res.status(404).json({ error: `Course not mapped for product ${incomingProductId}` });
    }

    // 3. Create User if not exists
    let user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      const salt = await bcrypt.genSalt(10);
      const randomPassword = generateRandomPassword();
      const hash = await bcrypt.hash(randomPassword, salt);

      user = await prisma.user.create({
        data: {
          email,
          password: hash,
          role: 'STUDENT',
        }
      });
      console.log(`New user created from Kiwify webhook: ${email}`);
      // TODO: Trigger an email provider to send the 'randomPassword' to the user here.
    }

    // 4. Create Enrollment & Handle duplicate requests safely
    // By using `upsert` and the `userId_courseId` unique constraint we defined earlier, 
    // it perfectly handles Kiwify sending the same webhook event multiple times without crashing.
    const enrollment = await prisma.enrollment.upsert({
      where: {
        userId_courseId: {
          userId: user.id,
          courseId: course.id,
        }
      },
      update: {
        // If they are already enrolled, make sure it's active!
        status: 'ACTIVE',
      },
      create: {
        userId: user.id,
        courseId: course.id,
        status: 'ACTIVE',
      }
    });

    console.log(`Enrollment assured for ${email} in course ${course.id}`);
    return res.status(200).json({ message: 'Success', enrollment });

  } catch (error) {
    console.error('Kiwify Webhook Error:', error);
    return res.status(500).json({ error: 'Internal Server Error handling webhook' });
  }
};
