import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import prisma from '../prisma.js';

const generateToken = (params = {}) => {
  return jwt.sign(params, process.env.JWT_SECRET || 'secret', {
    expiresIn: 86400,
  });
};

export const register = async (req, res) => {
  try {
    const { email, password, role } = req.body;

    if (await prisma.user.findUnique({ where: { email } })) {
      return res.status(400).json({ error: 'User already exists' });
    }

    const salt = await bcrypt.genSalt(10);
    const hash = await bcrypt.hash(password, salt);

    const user = await prisma.user.create({
      data: {
        email,
        password: hash,
        role: role || 'STUDENT',
      },
    });

    user.password = undefined;

    return res.json({
      user,
      token: generateToken({ id: user.id, role: user.role }),
    });
  } catch (err) {
    return res.status(400).json({ error: 'Registration failed' });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await prisma.user.findUnique({ where: { email } });

    if (!user) {
      return res.status(400).json({ error: 'User not found' });
    }

    if (!(await bcrypt.compare(password, user.password))) {
      return res.status(400).json({ error: 'Invalid password' });
    }

    user.password = undefined;

    return res.json({
      user,
      token: generateToken({ id: user.id, role: user.role }),
    });
  } catch (err) {
    return res.status(400).json({ error: 'Login failed' });
  }
};

export const getMe = async (req, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.userId },
      include: {
        enrollments: true,
        progress: true
      }
    });

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    user.password = undefined;
    return res.json(user);
  } catch (err) {
    return res.status(400).json({ error: 'Failed to fetch user profile' });
  }
};
