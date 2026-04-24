import React from 'react';
import { Link } from 'react-router-dom';
import styles from './Dashboard.module.css';

const Dashboard = () => {
  // Mock data representing the latest activity
  const lastActivity = {
    courseId: 2,
    courseTitle: 'Edição de Vídeo Profissional',
    lessonTitle: 'Masterclass de Color Grading',
    progress: 75,
  };

  // Mock data representing enrolled courses
  const enrolledCourses = [
    { id: 1, title: 'Introdução ao Cinema', progress: 100, completedLessons: 10, totalLessons: 10 },
    { id: 2, title: 'Edição de Vídeo Profissional', progress: 75, completedLessons: 15, totalLessons: 20 },
    { id: 3, title: 'Direção de Fotografia', progress: 20, completedLessons: 2, totalLessons: 10 },
  ];

  return (
    <div className={styles.dashboard}>
      <header className={styles.header}>
        <h1 className={styles.greeting}>Bem-vindo de volta!</h1>
        <p className={styles.subtext}>Acompanhe o seu progresso e continue aprendendo.</p>
      </header>

      {/* Resume Last Lesson Section */}
      <section className={styles.resumeSection}>
        <div className={styles.resumeCard}>
          <div className={styles.resumeInfo}>
            <span className={styles.resumeBadge}>Continuar Assistindo</span>
            <h2 className={styles.resumeCourse}>{lastActivity.courseTitle}</h2>
            <p className={styles.resumeLesson}>Aula atual: <strong>{lastActivity.lessonTitle}</strong></p>
            
            <div className={styles.progressSection}>
              <div className={styles.progressBar}>
                <div 
                  className={styles.progressFill} 
                  style={{ width: `${lastActivity.progress}%` }} 
                />
              </div>
              <span className={styles.progressText}>{lastActivity.progress}% Completo</span>
            </div>
          </div>
          <Link to={`/course/${lastActivity.courseId}`} className={styles.playButton} style={{textDecoration: 'none'}}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M8 5V19L19 12L8 5Z" fill="currentColor"/>
            </svg>
            Retomar Aula
          </Link>
        </div>
      </section>

      {/* Enrolled Courses Grid */}
      <section className={styles.coursesSection}>
        <h2 className={styles.sectionTitle}>Seus Cursos</h2>
        <div className={styles.grid}>
          {enrolledCourses.map(course => (
            <div key={course.id} className={styles.courseCard}>
              <div className={styles.courseHeader}>
                <h3 className={styles.courseTitle}>{course.title}</h3>
                <span className={styles.lessonCount}>{course.completedLessons}/{course.totalLessons} aulas</span>
              </div>
              
              <div className={styles.progressSection}>
                <div className={styles.progressHeader}>
                  <span>Progresso</span>
                  <span>{course.progress}%</span>
                </div>
                <div className={styles.progressBar}>
                  <div 
                    className={styles.progressFill} 
                    style={{ width: `${course.progress}%` }} 
                  />
                </div>
              </div>
              
              <Link to={`/course/${course.id}`} className={styles.continueBtn}>
                {course.progress === 100 ? 'Revisar Curso' : 'Continuar Aprendendo'}
              </Link>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default Dashboard;
