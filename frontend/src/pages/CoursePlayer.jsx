import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import styles from './CoursePlayer.module.css';

const MOCK_COURSE = {
  id: '1',
  title: 'Edição de Vídeo Profissional',
  modules: [
    {
      id: 'm1',
      title: 'Módulo 1: Fundamentos',
      lessons: [
        { id: 'l1', title: '1. O que é edição de vídeo', duration: '12:30', completed: true },
        { id: 'l2', title: '2. Conhecendo a interface', duration: '18:15', completed: true },
        { id: 'l3', title: '3. Atalhos Essenciais', duration: '08:45', completed: false },
      ]
    },
    {
      id: 'm2',
      title: 'Módulo 2: O Corte Perfeito',
      lessons: [
        { id: 'l4', title: '4. Técnicas de J-Cut e L-Cut', duration: '22:10', completed: false },
        { id: 'l5', title: '5. Ritmo e Fluxo', duration: '15:20', completed: false },
      ]
    }
  ]
};

const CoursePlayer = () => {
  const { courseId } = useParams();
  
  // Flatten lessons to easily find prev/next
  const allLessons = MOCK_COURSE.modules.flatMap(m => m.lessons);
  
  const [activeLessonId, setActiveLessonId] = useState(allLessons[0].id);
  const [completedLessons, setCompletedLessons] = useState(
    new Set(allLessons.filter(l => l.completed).map(l => l.id))
  );

  const activeLessonIndex = allLessons.findIndex(l => l.id === activeLessonId);
  const activeLesson = allLessons[activeLessonIndex];
  
  const hasNext = activeLessonIndex < allLessons.length - 1;
  const hasPrev = activeLessonIndex > 0;

  const handleNext = () => {
    if (hasNext) setActiveLessonId(allLessons[activeLessonIndex + 1].id);
  };

  const handlePrev = () => {
    if (hasPrev) setActiveLessonId(allLessons[activeLessonIndex - 1].id);
  };

  const toggleCompleted = () => {
    setCompletedLessons(prev => {
      const newSet = new Set(prev);
      if (newSet.has(activeLessonId)) {
        newSet.delete(activeLessonId);
      } else {
        newSet.add(activeLessonId);
      }
      return newSet;
    });
  };

  const isCompleted = completedLessons.has(activeLessonId);

  return (
    <div className={styles.playerContainer}>
      {/* Top Navbar */}
      <header className={styles.topHeader}>
        <Link to="/dashboard" className={styles.backButton}>
          &larr; Voltar
        </Link>
        <span className={styles.courseHeaderTitle}>{MOCK_COURSE.title}</span>
        <div className={styles.spacer}></div>
      </header>

      <div className={styles.playerLayout}>
        {/* Main Content (Video & Details) */}
        <main className={styles.mainContent}>
          <div className={styles.videoWrapper}>
            {/* Fake Video Player */}
            <div className={styles.fakeVideo}>
              <div className={styles.playIconHolder}>
                <span>▶</span>
              </div>
              <p className={styles.videoPlaceholderText}>Video Player: {activeLesson.title}</p>
            </div>
          </div>
          
          <div className={styles.lessonInfoAndControls}>
            <div className={styles.lessonHeader}>
              <h1 className={styles.lessonTitle}>{activeLesson.title}</h1>
              
              <button 
                className={`${styles.markCompletedBtn} ${isCompleted ? styles.completed : ''}`}
                onClick={toggleCompleted}
              >
                {isCompleted ? '✓ Concluída' : 'Marcar como Concluída'}
              </button>
            </div>

            <div className={styles.navigationRow}>
              <button 
                className={styles.navBtn} 
                onClick={handlePrev} 
                disabled={!hasPrev}
              >
                &larr; Aula Anterior
              </button>
              
              <button 
                className={`${styles.navBtn} ${styles.primaryNavBtn}`} 
                onClick={handleNext} 
                disabled={!hasNext}
              >
                Próxima Aula &rarr;
              </button>
            </div>
            
            <div className={styles.lessonDescription}>
              <p>Mussum Ipsum, cacilds vidis litro abertis. Casamentiss faiz malandris se pirulitá. Posuere libero varius. Nullam a nisl ut ante blandit hendrerit. Aenean sit amet leo.</p>
            </div>
          </div>
        </main>

        {/* Sidebar Modules List */}
        <aside className={styles.sidebar}>
          <div className={styles.sidebarHeader}>
            <h3>Conteúdo do Curso</h3>
          </div>
          <div className={styles.modulesScroll}>
            {MOCK_COURSE.modules.map(module => (
              <div key={module.id} className={styles.moduleBlock}>
                <h4 className={styles.moduleTitle}>{module.title}</h4>
                <ul className={styles.lessonList}>
                  {module.lessons.map(lesson => {
                    const isActive = lesson.id === activeLessonId;
                    const isDone = completedLessons.has(lesson.id);
                    return (
                      <li 
                        key={lesson.id} 
                        className={`${styles.lessonItem} ${isActive ? styles.activeLesson : ''}`}
                        onClick={() => setActiveLessonId(lesson.id)}
                      >
                        <div className={styles.lessonIndicator}>
                          {isDone ? (
                            <span className={styles.checkDone}>✓</span>
                          ) : isActive ? (
                            <span className={styles.dotActive}></span>
                          ) : (
                            <span className={styles.dotInactive}></span>
                          )}
                        </div>
                        <div className={styles.lessonTextCol}>
                          <span className={styles.lessonItemTitle}>{lesson.title}</span>
                          <span className={styles.lessonDuration}>{lesson.duration}</span>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>
        </aside>
      </div>
    </div>
  );
};

export default CoursePlayer;
