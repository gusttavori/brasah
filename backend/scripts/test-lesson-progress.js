import { prisma } from '../src/config/prisma.js';

const BASE_URL = 'http://localhost:3000';

async function testLessonProgress() {
  console.log('Testing student lesson progress and playback tracking...');

  // 1. Busca ou cria um curso com módulo e aula para teste
  let course = await prisma.course.findFirst({
    include: {
      modules: {
        include: { lessons: true }
      }
    }
  });

  if (!course || !course.modules[0] || !course.modules[0].lessons[0]) {
    console.log('Criando curso e aula para teste...');
    const adminUser = await prisma.user.findFirst({ where: { role: 'ADMIN' } }) ||
      await prisma.user.create({
        data: {
          email: `admin_seed_${Date.now()}@brasah.com.br`,
          password: 'seedPassword123',
          nome: 'Admin Seed',
          role: 'ADMIN'
        }
      });

    course = await prisma.course.create({
      data: {
        title: 'Curso de Edição BRASAH Teste',
        authorId: adminUser.id,
        modules: {
          create: {
            title: 'Módulo 1: Fundamentos',
            lessons: {
              create: {
                title: 'Aula 1: Introdução à Linha do Tempo',
                videoUrl: 'https://sample-videos.com/video123/mp4/720/big_buck_bunny_720p_1mb.mp4',
                duration: '15'
              }
            }
          }
        }
      },
      include: {
        modules: {
          include: { lessons: true }
        }
      }
    });
  }

  const lesson = course.modules[0].lessons[0];
  console.log(`Using course "${course.title}" and lesson "${lesson.title}" (ID: ${lesson.id})`);

  // 2. Cadastra um aluno e matricula no curso
  const studentEmail = `student_progress_${Date.now()}@brasah.com.br`;
  const regRes = await fetch(`${BASE_URL}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: studentEmail, password: 'senhaAluno123', nome: 'Aluno Progresso' })
  });
  const regData = await regRes.json();
  const token = regData.token;
  const userId = regData.user.id;

  // Matricula o aluno
  await prisma.enrollment.create({
    data: {
      userId,
      courseId: course.id,
      status: 'ACTIVE'
    }
  });
  console.log('Student enrolled actively in the course.');

  // 3. Salva progresso de reprodução contínuo
  const progressRes = await fetch(`${BASE_URL}/lessons/${lesson.id}/progress`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      lastPosition: 125.75,
      percent: 42,
      completed: false
    })
  });
  const progressData = await progressRes.json();
  if (progressRes.status !== 200) throw new Error('Failed to save playback progress');
  console.log('3. Playback progress saved (lastPosition: 125.75s, percent: 42%)');

  // 4. Consulta o progresso salvo
  const getProgressRes = await fetch(`${BASE_URL}/lessons/${lesson.id}/progress`, {
    headers: { 'Authorization': `Bearer ${token}` }
  });
  const getProgressData = await getProgressRes.json();
  if (Math.abs(getProgressData.lastPosition - 125.75) > 0.01) {
    throw new Error(`lastPosition mismatch: ${getProgressData.lastPosition}`);
  }
  console.log('4. Playback position verified from API:', getProgressData.lastPosition);

  // 5. Marca aula como concluída via toggle
  const completeRes = await fetch(`${BASE_URL}/lessons/${lesson.id}/complete`, {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${token}` }
  });
  const completeData = await completeRes.json();
  if (!completeData.concluida) throw new Error('Lesson completion toggle failed to mark true');
  console.log('5. Lesson marked completed:', completeData.concluida);

  // 6. Desmarca aula via toggle
  const uncompleteRes = await fetch(`${BASE_URL}/lessons/${lesson.id}/complete`, {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${token}` }
  });
  const uncompleteData = await uncompleteRes.json();
  if (uncompleteData.concluida) throw new Error('Lesson completion toggle failed to unmark');
  console.log('6. Lesson unmarked completed:', uncompleteData.concluida);

  console.log('\n🎉 ALL LESSON PROGRESS & PLAYBACK TESTS PASSED!');
  process.exit(0);
}

testLessonProgress().catch(err => {
  console.error('Test error:', err);
  process.exit(1);
});
