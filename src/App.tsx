import {
  ArrowDownToLine, ArrowLeft, ArrowRight, BookOpen, BookOpenText, Check, ChevronRight, CircleHelp,
  Clock3, GraduationCap, House, Layers3, Settings, Sparkles, Wifi, WifiOff,
} from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { McpSettings, localStudi, mcpRequest } from './components/McpSettings'
import { Author } from './components/Author'
import { BackupControls } from './components/BackupControls'
import { FlashcardDeck } from './components/FlashcardDeck'
import { LessonReader } from './components/LessonReader'
import { LessonSearch, type SearchValues } from './components/LessonSearch'
import { OtaBanner } from './components/OtaBanner'
import { readContent } from './db/contentStore'
import type { UserData } from './db/indexeddb'
import { scheduleReview } from './db/review'
import { editUser, emptyUser, onUserChanged, readUser } from './db/userStore'
import { catalogTitle } from './lessonSearch'
import { checkForUpdate } from './ota/checker'
import { applyUpdate } from './ota/migrator'
import type { ContentPack, ContentSnapshot, Manifest } from './ota/types'

const navigation = [
  { id: 'home', title: 'Tổng quan', icon: House },
  { id: 'library', title: 'Khóa học', icon: BookOpen },
  { id: 'author', title: 'Biên soạn', icon: Sparkles },
  { id: 'review', title: 'Ôn tập', icon: Layers3 },
  { id: 'settings', title: 'Cài đặt', icon: Settings },
] as const

type Page = typeof navigation[number]['id']
type InstallEvent = Event & { prompt(): Promise<unknown> }
const emptyPacks: ContentPack[] = []

function courseKey(pack: ContentPack) {
  if (pack.course) return `course:${pack.course.id}`
  return pack.subject ? `subject:${pack.subject}` : `pack:${pack.packId}`
}

export default function App() {
  const [page, setPage] = useState<Page>('home')
  const [lessonId, setLessonId] = useState<string>()
  const [packId, setPackId] = useState<string>()
  const [courseId, setCourseId] = useState<string>()
  const [search, setSearch] = useState<SearchValues>({ query: '', courseId: '' })
  const [fromSearch, setFromSearch] = useState(false)
  const [content, setContent] = useState<ContentSnapshot>()
  const [user, setUser] = useState<UserData>(emptyUser)
  const [pending, setPending] = useState<Manifest>()
  const [busy, setBusy] = useState(true)
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')
  const [storageError, setStorageError] = useState('')
  const [online, setOnline] = useState(navigator.onLine)
  const [now, setNow] = useState(Date.now)
  const [install, setInstall] = useState<InstallEvent>()
  const [offlineReady, setOfflineReady] = useState(Boolean(navigator.serviceWorker?.controller))

  useEffect(() => {
    const clock = window.setInterval(() => setNow(Date.now()), 30_000)
    const updateNetwork = () => setOnline(navigator.onLine)
    const updateOffline = () => setOfflineReady(Boolean(navigator.serviceWorker?.controller))
    const offerInstall = (event: Event) => {
      event.preventDefault()
      setInstall(event as InstallEvent)
    }
    const clearInstall = () => setInstall(undefined)
    window.addEventListener('online', updateNetwork)
    window.addEventListener('offline', updateNetwork)
    window.addEventListener('beforeinstallprompt', offerInstall)
    window.addEventListener('appinstalled', clearInstall)
    navigator.serviceWorker?.addEventListener('controllerchange', updateOffline)

    const unsubscribe = onUserChanged(() => {
      void readUser().then(setUser, () => setStorageError('Không đọc được dữ liệu học tập.'))
    })
    void readUser().then(setUser, () => setStorageError('Không đọc được dữ liệu học tập.'))
    void sync(false)
    return () => {
      window.clearInterval(clock)
      unsubscribe()
      window.removeEventListener('online', updateNetwork)
      window.removeEventListener('offline', updateNetwork)
      window.removeEventListener('beforeinstallprompt', offerInstall)
      window.removeEventListener('appinstalled', clearInstall)
      navigator.serviceWorker?.removeEventListener('controllerchange', updateOffline)
    }
  }, [])

  useEffect(() => {
    if (!localStudi || !content || busy || page === 'author') return
    let cancelled = false
    async function refresh() {
      try {
        const { version } = await mcpRequest<{version?:string}>('version')
        if (!version || cancelled || version === content?.contentVersion) return
        const manifest = await checkForUpdate(content)
        if (!manifest || cancelled || manifest.contentVersion !== version) return
        const next = await applyUpdate(manifest, content)
        if (!cancelled) {
          setContent(next ?? await readContent())
          setPending(undefined)
          setNotice('Đã cập nhật học liệu từ MCP.')
        }
      } catch { /* Local author server may be offline. */ }
    }
    const timer = window.setInterval(() => void refresh(), 5000)
    return () => { cancelled = true; window.clearInterval(timer) }
  }, [content, busy, page])

  async function sync(manual: boolean) {
    setBusy(true)
    setError('')
    setNotice('')
    setPending(undefined)
    let current: ContentSnapshot | undefined
    try {
      current = await readContent()
      setContent(current)
      if (!navigator.onLine) {
        if (manual || !current) setError('Bạn đang ngoại tuyến. Hãy kết nối mạng để tải học liệu.')
        return
      }
      const manifest = await checkForUpdate(current)
      if (manifest && !current) {
        setContent(await applyUpdate(manifest, undefined) ?? await readContent())
      } else if (manifest) {
        setPending(manifest)
      } else if (manual) {
        setNotice('Học liệu đã được cập nhật.')
      }
    } catch (problem) {
      if (manual || !current) setError(problem instanceof Error ? problem.message : 'Không tải được học liệu.')
    } finally {
      setBusy(false)
    }
  }

  async function updateContent() {
    if (!pending || busy) return
    setBusy(true)
    setError('')
    setNotice('')
    try {
      const next = await applyUpdate(pending, content)
      const installed = next ?? await readContent()
      setContent(installed)
      setCourseId((selected) => {
        if (!selected || installed?.packs.some((pack) => courseKey(pack) === selected)) return selected
        const priorPacks = new Set(content?.packs.filter((pack) => courseKey(pack) === selected).map((pack) => pack.packId))
        const adopted = installed?.packs.find((pack) => priorPacks.has(pack.packId))
        return adopted ? courseKey(adopted) : undefined
      })
      setPending(undefined)
      setNotice(next ? 'Đã cập nhật học liệu.' : 'Học liệu vừa thay đổi trong một cửa sổ khác. Bạn có thể kiểm tra lại.')
    } catch (problem) {
      setError(problem instanceof Error ? problem.message : 'Không áp dụng được bản cập nhật.')
    } finally {
      setBusy(false)
    }
  }

  async function save(edit: (data: UserData) => void) {
    try {
      setUser(await editUser(edit))
      setStorageError('')
      return true
    } catch {
      setStorageError('Không lưu được thay đổi. Vui lòng thử lại.')
      return false
    }
  }

  const packs = content?.packs ?? emptyPacks
  const courses = useMemo(() => {
    const catalog = new Map<string, ContentPack[]>()
    for (const pack of packs) {
      const id = courseKey(pack)
      const chapters = catalog.get(id) ?? []
      chapters.push(pack)
      catalog.set(id, chapters)
    }
    for (const group of catalog.values()) {
      group.sort((a, b) => (a.course?.chapter ?? 0) - (b.course?.chapter ?? 0))
    }
    return catalog
  }, [packs])
  const lessons = Array.from(courses.values()).flatMap((group) =>
    group.flatMap((pack) => pack.lessons.map((lesson) => ({ pack, lesson }))),
  )
  const active = lessons.find(({ lesson }) => lesson.id === lessonId)
  const currentPack = packs.find((pack) => pack.packId === packId)
  const chapters = courseId ? courses.get(courseId) ?? [] : []
  const courseLessons = lessons.filter(({ pack }) => chapters.includes(pack))
  const lessonPosition = courseLessons.findIndex(({ lesson }) => lesson.id === lessonId)
  const previousLesson = lessonPosition > 0 ? courseLessons[lessonPosition - 1] : undefined
  const followingLesson = lessonPosition >= 0 ? courseLessons[lessonPosition + 1] : undefined
  const firstChapter = chapters[0]
  const hasCourseOverview = Boolean(firstChapter?.course) || chapters.length > 1
  const courseCompleted = courseLessons.filter(({ lesson }) => user.completedLessons[lesson.id]).length
  const nextCourseLesson = courseLessons.find(({ lesson }) => !user.completedLessons[lesson.id]) ?? courseLessons[0]
  const next = lessons.find(({ lesson }) => !user.completedLessons[lesson.id]) ?? lessons[0]
  const totalCompleted = lessons.filter(({ lesson }) => user.completedLessons[lesson.id]).length
  const percent = lessons.length ? Math.round(totalCompleted * 100 / lessons.length) : 0
  const allDone = lessons.length > 0 && totalCompleted === lessons.length
  const allCards = lessons.flatMap(({ lesson }) => lesson.flashcards.map((card) => ({
    ...card, key: `${lesson.id}/${card.id}`, lessonTitle: lesson.title,
  })))
  const dueCards = allCards.filter((card) => {
    const schedule = user.sm2Cards[card.key]
    return !schedule || Date.parse(schedule.dueDate) <= now
  })
  const known = new Set(lessons.map(({ lesson }) => lesson.id))
  const archived = content ? [...new Set([
    ...Object.keys(user.notes), ...Object.keys(user.completedLessons),
    ...Object.keys(user.quizResults).map((key) => key.split('/')[0]),
    ...Object.keys(user.sm2Cards).map((key) => key.split('/')[0]),
  ])].filter((id) => !known.has(id)).sort() : []

  function navigate(target: Page) {
    setLessonId(undefined)
    setPackId(undefined)
    setCourseId(undefined)
    setFromSearch(false)
    setPage(target)
    window.scrollTo(0, 0)
  }

  function openLesson(id: string, chapterId: string, searchResult = false) {
    setPage('library')
    setPackId(chapterId)
    setLessonId(id)
    setFromSearch(searchResult)
    const chapter = packs.find((pack) => pack.packId === chapterId)
    setCourseId(chapter ? courseKey(chapter) : undefined)
    window.scrollTo(0, 0)
  }

  function review(key: string, rating: 0 | 3 | 4 | 5) {
    return save((data) => { data.sm2Cards[key] = scheduleReview(data.sm2Cards[key], rating) })
  }

  function catalogRow(id: string, title: string, subtitle: string | undefined, description: string | undefined, entries: ContentPack['lessons'], onClick: () => void) {
    const completed = entries.filter((lesson) => user.completedLessons[lesson.id]).length
    return <button className="panel pack-row" key={id} onClick={onClick}>
      <span className="tile-icon"><BookOpenText size={23} /></span>
      <span className="pack-label">
        {subtitle && <span className="pack-subject">{subtitle}</span>}
        <strong>{title}</strong>
        {description && <span className="muted">{description}</span>}
      </span>
      <span className="pack-progress">
        <span>{completed}/{entries.length} bài</span>
        <progress value={completed} max={entries.length || 1} aria-label={`Tiến độ ${title}`} />
      </span>
      <ChevronRight size={19} />
    </button>
  }

  const courseList = courses.size ? <div className="pack-list">{Array.from(courses, ([id, group]) => {
    const first = group[0]
    const grouped = Boolean(first.course) || group.length > 1
    const title = catalogTitle(group)
    const entries = group.flatMap((pack) => pack.lessons)
    return catalogRow(id, title, grouped ? `${group.length} chương · ${entries.length} bài` : first.subject, grouped ? undefined : first.description, entries, () => {
      navigate('library')
      setCourseId(id)
      if (!grouped) setPackId(first.packId)
    })
  })}</div> : <div className="panel empty"><BookOpen size={28} /><p>{busy ? 'Đang tải học liệu…' : 'Chưa có học liệu trên thiết bị.'}</p></div>

  const reading = page === 'library' && Boolean(active)
  return (
    <div className={reading ? 'layout reading' : 'layout'}>
      <aside className="sidebar">
        <button className="brand" onClick={() => navigate('home')} aria-label="Studi · Tổng quan">
          <span className="brand-mark"><BookOpen size={23} /></span>
          <span>studi<span className="brand-period">.</span></span>
        </button>
        <nav aria-label="Điều hướng chính">
          {navigation.map(({ id, title, icon: Icon }) => (
            <button key={id} className={`nav-link ${page === id ? 'active' : ''}`} aria-current={page === id ? 'page' : undefined} onClick={() => navigate(id)}>
              <Icon size={20} /> <span>{title}</span>
            </button>
          ))}
        </nav>
        <div className="sidebar-footer">
          {install && <button className="button secondary" onClick={() => {
            void install.prompt().finally(() => setInstall(undefined))
          }}><ArrowDownToLine size={16} /> Cài Studi</button>}
          <div className="connection">
            <span className={online ? 'online-dot' : 'offline-dot'} />
            {online ? 'Đang trực tuyến' : 'Đang ngoại tuyến'}
          </div>
        </div>
      </aside>

      <main className="main">
        <div className="topline">
          {reading ? <button className="button text-button" onClick={() => {
            if (fromSearch) navigate('library')
            else { setLessonId(undefined); window.scrollTo(0, 0) }
          }}><ArrowLeft size={17} /> {fromSearch ? 'Về kết quả tìm kiếm' : 'Về chương'}</button>
            : <span className="current-page">{navigation.find(({ id }) => id === page)?.title}</span>}
          <OtaBanner available={Boolean(pending)} busy={busy} notice={notice} error={error} onCheck={() => void sync(true)} onApply={() => void updateContent()} onDismiss={() => {
            setPending(undefined)
            setNotice('')
            setError('')
          }} />
        </div>
        {storageError && <p className="storage-error" role="alert">{storageError}</p>}

        {page === 'home' && <>
          <header className="page-heading">
            <h1>Góc tự học của bạn<span>.</span></h1>
            <p>Học theo nhịp của mình, ôn lại khi cần.</p>
          </header>
          <section className="hero">
            <div className="hero-copy">
              <span className="hero-label"><Sparkles size={16} /> {allDone ? 'Đã hoàn thành' : 'Lộ trình học'}</span>
              <h2>{next?.pack.course?.title ?? next?.pack.subject ?? next?.pack.title ?? 'Sẵn sàng tự học'}</h2>
              <p>{next ? next.lesson.title : 'Học liệu sẽ xuất hiện sau khi được tải về.'}</p>
              <button className="button hero-button" disabled={!next} onClick={() => next && openLesson(next.lesson.id, next.pack.packId)}>
                {allDone ? 'Đọc lại từ đầu' : totalCompleted ? 'Tiếp tục học' : 'Bắt đầu học'} <ArrowRight size={17} />
              </button>
            </div>
            <div className="hero-art" aria-hidden="true">
              <div className="art-orbit orbit-outer" />
              <div className="art-orbit orbit-inner" />
              <span className="art-spark spark-one">✦</span><span className="art-spark spark-two">✧</span>
              <span className="art-dot dot-one" /><span className="art-dot dot-two" />
              <div className="art-card art-card-back" />
              <div className="art-card art-card-front"><BookOpenText size={70} strokeWidth={1.35} /></div>
              <span className="art-badge"><Check size={22} strokeWidth={2.3} /></span>
            </div>
          </section>
          <div className="dashboard-grid">
            <section>
              <div className="section-heading">
                <h2>Khóa học</h2>
                <button className="button text-button" onClick={() => navigate('library')}>Xem tất cả <ChevronRight size={17} /></button>
              </div>
              {courseList}
            </section>
            <section>
              <div className="section-heading"><h2>Tiến độ của bạn</h2></div>
              <div className="panel progress-panel">
                <div className="progress-summary">
                  <div className="ring" style={{ background: `conic-gradient(#5b895f ${percent}%, #e9eee3 0)` }}><strong>{percent}%</strong></div>
                  <div><strong>{totalCompleted}/{lessons.length} bài</strong><span className="muted">Đã hoàn thành</span></div>
                </div>
                <button className="review-link" onClick={() => navigate('review')}><span className="small-tile"><Layers3 size={18} /></span>
                  <span>{dueCards.length} thẻ đến lịch ôn</span><ChevronRight size={17} /></button>
              </div>
            </section>
          </div>
        </>}

        {page === 'library' && (active ? <>
          <LessonReader
            key={active.lesson.id}
            pack={active.pack}
            lesson={active.lesson}
            user={user}
            dueCards={dueCards.filter((card) => card.key.startsWith(`${active.lesson.id}/`))}
            onComplete={() => void save((data) => {
              data.completedLessons[active.lesson.id] ??= { completedAt: new Date().toISOString() }
            })}
            onNote={(note) => save((data) => {
              if (note) data.notes[active.lesson.id] = note
              else delete data.notes[active.lesson.id]
            })}
            onGrade={(quizId, score) => save((data) => {
              data.quizResults[`${active.lesson.id}/${quizId}`] = { score, total: 1, updatedAt: new Date().toISOString() }
            })}
            onReview={review}
          />
          {(previousLesson || followingLesson) && <nav className="lesson-navigation" aria-label="Điều hướng bài học">
            {previousLesson && <button className="button secondary" onClick={() => openLesson(previousLesson.lesson.id, previousLesson.pack.packId)}>
              <ArrowLeft size={17} /> <span>Bài trước · {previousLesson.lesson.title}</span>
            </button>}
            {followingLesson && <button className="button primary next-lesson" onClick={() => openLesson(followingLesson.lesson.id, followingLesson.pack.packId)}>
              <span>Bài tiếp theo · {followingLesson.lesson.title}</span> <ArrowRight size={17} />
            </button>}
          </nav>}
        </> : currentPack ? <>
          <button className="button text-button" onClick={() => {
            if (hasCourseOverview) {
              setLessonId(undefined)
              setPackId(undefined)
              window.scrollTo(0, 0)
            } else navigate('library')
          }}><ArrowLeft size={18} /> {hasCourseOverview ? 'Lộ trình khóa học' : 'Tất cả khóa học'}</button>
          <header className="page-heading"><h1>{currentPack.title}</h1>{currentPack.description && <p>{currentPack.description}</p>}</header>
          <div className="pack-list">
            {currentPack.lessons.map((lesson) => <button key={lesson.id} className="panel pack-row" onClick={() => openLesson(lesson.id, currentPack.packId)}>
              <span className="tile-icon">{user.completedLessons[lesson.id] ? <Check size={23} /> : <BookOpenText size={23} />}</span>
              <span className="pack-label"><strong>{lesson.title}</strong>{lesson.summary && <span className="muted">{lesson.summary}</span>}</span>
              {lesson.minutes && <span className="inline-muted lesson-minutes"><Clock3 size={16} /> {lesson.minutes} phút</span>}
              <ChevronRight size={19} />
            </button>)}
            {!currentPack.lessons.length && <p className="muted">Chương này chưa có bài học.</p>}
          </div>
        </> : firstChapter ? <>
          <button className="button text-button" onClick={() => navigate('library')}><ArrowLeft size={18} /> Tất cả khóa học</button>
          <header className="page-heading">
            <h1>{firstChapter.course?.title ?? firstChapter.subject ?? firstChapter.title}</h1>
            <p>{chapters.length} chương · {courseLessons.length} bài · {courseCompleted}/{courseLessons.length} bài đã hoàn thành</p>
            {nextCourseLesson && <div className="actions">
              <button className="button primary" onClick={() => openLesson(nextCourseLesson.lesson.id, nextCourseLesson.pack.packId)}>
                {courseCompleted === courseLessons.length ? 'Học lại từ đầu' : courseCompleted ? 'Tiếp tục khóa học' : 'Bắt đầu khóa học'} <ArrowRight size={17} />
              </button>
            </div>}
          </header>
          <div className="pack-list">{chapters.map((chapter) =>
            catalogRow(chapter.packId, chapter.title, undefined, chapter.description, chapter.lessons, () => {
              setPackId(chapter.packId)
              window.scrollTo(0, 0)
            }),
          )}</div>
        </> : <>
          <header className="page-heading"><h1>Khóa học<span>.</span></h1><p>Tìm một bài học hoặc mở lộ trình của từng khóa.</p></header>
          {lessonId && <p className="muted">Bài này đã được lưu trữ. Tiến độ và ghi chú có trong Cài đặt.</p>}
          <LessonSearch courses={courses} values={search} onChange={setSearch}
            onOpen={(id, chapterId) => openLesson(id, chapterId, true)}>
            {courseList}
          </LessonSearch>
        </>)}

        {content && <div hidden={page !== 'author'}>
          <Author courses={courses} content={content} onSave={setContent} />
        </div>}
        {page === 'review' && <>
          <header className="page-heading"><h1>Ôn tập<span>.</span></h1><p>Lật thẻ và chọn mức độ ghi nhớ để Studi lên lịch ôn tiếp theo.</p></header>
          <section className="panel review-panel"><h2><Layers3 size={22} /> Thẻ đến lịch</h2><FlashcardDeck cards={dueCards} onReview={review} /></section>
        </>}

        {page === 'settings' && <>
          <header className="page-heading"><h1>Cài đặt<span>.</span></h1><p>Quản lý dữ liệu học tập trên trình duyệt này.</p></header>
          <div className="settings-stack">
            <McpSettings user={user} />
            <BackupControls onRestore={setUser} />
            <section className="panel settings-panel">
              <h2>{offlineReady ? <WifiOff size={21} /> : <Wifi size={21} />} Học ngoại tuyến</h2>
              <p className="muted">{offlineReady && content ? 'Studi đã sẵn sàng để đọc học liệu đã tải khi mất mạng.' : 'Mở bản đã build khi có mạng để Studi tải ứng dụng và học liệu cho lần học ngoại tuyến.'}</p>
              {install && <button className="button secondary" onClick={() => {
                void install.prompt().finally(() => setInstall(undefined))
              }}><ArrowDownToLine size={17} /> Cài Studi</button>}
            </section>
            {archived.length > 0 && <section className="panel settings-panel">
              <h2>Dữ liệu bài đã lưu trữ</h2>
              <p className="muted">Các bài dưới đây đã rời học liệu hiện tại. Dữ liệu học của bạn vẫn có trong tệp sao lưu.</p>
              {archived.map((id) => <details key={id}>
                <summary>{id}{user.completedLessons[id] && ' · Đã hoàn thành'}</summary>
                {user.notes[id] && <p className="archived-note">{user.notes[id]}</p>}
                <div className="archive-stats">
                  <span><CircleHelp size={15} /> {Object.keys(user.quizResults).filter((key) => key.startsWith(`${id}/`)).length} kết quả</span>
                  <span><Layers3 size={15} /> {Object.keys(user.sm2Cards).filter((key) => key.startsWith(`${id}/`)).length} lịch ôn</span>
                </div>
              </details>)}
            </section>}
          </div>
        </>}
        <footer className="main-footer"><GraduationCap size={16} /> Studi</footer>
      </main>
    </div>
  )
}
