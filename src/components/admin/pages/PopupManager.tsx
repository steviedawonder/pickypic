import { useState, useEffect, useCallback } from 'react';
import { colors, s } from '../shared/styles';
import { fetchPopupBanners, createPopupBanner, updatePopupBanner, deletePopupBanner, uploadImage as uploadImageAsset, uploadFile, triggerRebuild } from '../adminClient';
import { publishDateToIso, isoToPublishDateInput } from '../shared/publishDate';

// Uploads go through a Vercel function capped at 4.5 MB per request, and the
// file travels base64-encoded (×1.33), so ~3 MB is the most that fits.
const MAX_VIDEO_BYTES = 3 * 1024 * 1024;

// The homepage sizes the popup from these before the video arrives (no layout
// shift). A load failure here usually means a codec the browser can't play (HEVC).
function readVideoSize(file: File): Promise<{ width: number; height: number }> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const video = document.createElement('video');
    video.preload = 'metadata';
    video.onloadedmetadata = () => {
      URL.revokeObjectURL(url);
      resolve({ width: video.videoWidth, height: video.videoHeight });
    };
    video.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('이 영상을 재생할 수 없어요. H.264 mp4로 다시 저장해 주세요.'));
    };
    video.src = url;
  });
}

// Both ends are optional; a popup with neither is always on. The homepage hides
// it from the end time itself, so an end of 3/28 00:00 means "through 3/27".
function periodError(from: string, until: string): string | null {
  return from && until && new Date(from) >= new Date(until)
    ? '노출 종료는 노출 시작보다 뒤여야 해요.'
    : null;
}

function periodStatus(banner: any): string {
  if (!banner.showFrom && !banner.showUntil) return '항상 노출';
  const now = Date.now();
  if (banner.showFrom && now < Date.parse(banner.showFrom)) return '노출 전';
  if (banner.showUntil && now >= Date.parse(banner.showUntil)) return '노출 종료됨';
  return '노출 기간 중';
}

function PopupPeriod({ banner, onSaved }: { banner: any; onSaved: () => void }) {
  const savedFrom = isoToPublishDateInput(banner.showFrom);
  const savedUntil = isoToPublishDateInput(banner.showUntil);
  const [from, setFrom] = useState(savedFrom);
  const [until, setUntil] = useState(savedUntil);
  const [saving, setSaving] = useState(false);
  const changed = from !== savedFrom || until !== savedUntil;

  const save = async () => {
    const error = periodError(from, until);
    if (error) { alert(error); return; }
    setSaving(true);
    try {
      await updatePopupBanner(
        banner._id,
        { ...(from && { showFrom: publishDateToIso(from) }), ...(until && { showUntil: publishDateToIso(until) }) },
        [...(from ? [] : ['showFrom']), ...(until ? [] : ['showUntil'])],
      );
      onSaved();
      triggerRebuild();
    } catch (e) {
      alert('노출 기간 저장에 실패했습니다.');
    } finally {
      setSaving(false);
    }
  };

  const input = { ...s.input, padding: '6px 8px', fontSize: 12 };
  const label = { ...s.label, fontSize: 11, marginBottom: 4 };
  return (
    <div style={{ marginBottom: 12 }}>
      <p style={{ fontSize: 11, color: colors.textLight, marginBottom: 8 }}>{periodStatus(banner)}</p>
      <label style={label}>노출 시작
        <input type="datetime-local" style={input} value={from} onChange={e => setFrom(e.target.value)} />
      </label>
      <label style={label}>노출 종료
        <input type="datetime-local" style={input} value={until} onChange={e => setUntil(e.target.value)} />
      </label>
      {changed && (
        <button onClick={save} disabled={saving} style={{ ...s.btn, ...s.btnPrimary, padding: '4px 12px', fontSize: 11, width: '100%' }}>
          {saving ? '저장 중...' : '기간 저장'}
        </button>
      )}
    </div>
  );
}

const EMPTY_FORM = { linkUrl: '/rental', altText: '', showFrom: '', showUntil: '' };

function PopupManager() {
  const [banners, setBanners] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);

  const load = useCallback(() => {
    setLoading(true);
    fetchPopupBanners().then(setBanners).finally(() => setLoading(false));
  }, []);

  useEffect(() => { load(); }, [load]);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const badPeriod = periodError(form.showFrom, form.showUntil);
    if (badPeriod) {
      alert(badPeriod);
      e.target.value = '';
      return;
    }
    const isVideo = file.type.startsWith('video/');
    if (isVideo && file.type !== 'video/mp4') {
      alert('mp4 파일만 올릴 수 있어요.');
      e.target.value = '';
      return;
    }
    if (isVideo && file.size > MAX_VIDEO_BYTES) {
      alert(`3MB 이하로 줄여 주세요. (지금 ${(file.size / 1024 / 1024).toFixed(1)}MB)`);
      e.target.value = '';
      return;
    }
    setUploading(true);
    try {
      let media;
      if (isVideo) {
        const { width, height } = await readVideoSize(file);
        const asset = await uploadFile(file);
        media = {
          video: { _type: 'file', asset: { _type: 'reference', _ref: asset._id } },
          videoWidth: width,
          videoHeight: height,
        };
      } else {
        const asset = await uploadImageAsset(file);
        media = { image: { _type: 'image', asset: { _type: 'reference', _ref: asset._id } } };
      }
      await createPopupBanner({
        isActive: true,
        linkUrl: form.linkUrl || '/rental',
        altText: form.altText || '피키픽 포토부스',
        ...(form.showFrom && { showFrom: publishDateToIso(form.showFrom) }),
        ...(form.showUntil && { showUntil: publishDateToIso(form.showUntil) }),
        ...media,
      });
      setForm(EMPTY_FORM);
      e.target.value = '';
      load();
      triggerRebuild();
      alert('팝업 배너가 추가되었습니다!');
    } catch (err: any) {
      alert('업로드 실패: ' + err.message);
    } finally {
      setUploading(false);
    }
  };

  const toggleActive = async (id: string, current: boolean) => {
    try {
      await updatePopupBanner(id, { isActive: !current });
      load();
      triggerRebuild();
    } catch (e) {
      alert('상태 변경에 실패했습니다.');
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm('이 팝업 배너를 삭제하시겠습니까?')) {
      try {
        await deletePopupBanner(id);
        load();
        triggerRebuild();
      } catch (e) {
        alert('삭제에 실패했습니다.');
      }
    }
  };

  return (
    <div>
      <div style={s.header}><h1 style={s.title}>팝업 관리</h1></div>

      <div style={s.card}>
        <h3 style={{ fontSize: 14, fontWeight: 700, marginBottom: 8 }}>🖼️ 새 팝업 배너 추가</h3>
        <p style={{ fontSize: 12, color: colors.textLight, marginBottom: 16 }}>이미지 또는 mp4 영상(H.264 권장, 3MB 이하). 영상은 소리 없이 반복 재생됩니다.<br />노출 시작·종료를 비워 두면 항상 보입니다. 기간을 정하면 그 기간에만, 항상 보이는 팝업보다 먼저 보입니다. 종료 시각이 되면 바로 안 보입니다.</p>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr auto', gap: 12, alignItems: 'end' }}>
          <div>
            <label style={s.label}>클릭 시 이동 페이지</label>
            <select style={s.input} value={form.linkUrl} onChange={e => setForm(p => ({ ...p, linkUrl: e.target.value }))}>
              <option value="/">홈</option>
              <option value="/rental">렌탈문의</option>
              <option value="/newyear2027">신년 할인 문의</option>
              <option value="/collaboration">협업제안</option>
              <option value="/products">제품소개</option>
              <option value="/about">회사소개</option>
              <option value="/portfolio">포트폴리오</option>
              <option value="/blog">블로그</option>
              <option value="/shop">구매문의</option>
              <option value="/ai-photobooth">AI 포토부스</option>
              <option value="/ai-personal-color">AI 퍼스널컬러</option>
              <option value="/skincode">AI 스킨코드</option>
              <option value="/support">고객지원</option>
            </select>
          </div>
          <div>
            <label style={s.label}>배너 설명 (접근성)</label>
            <input style={s.input} value={form.altText} onChange={e => setForm(p => ({ ...p, altText: e.target.value }))} placeholder="팝업 배너 설명" />
          </div>
          <div style={{ gridRow: 2 }}>
            <label style={s.label} htmlFor="popup-show-from">노출 시작 (선택)</label>
            <input id="popup-show-from" type="datetime-local" style={s.input} value={form.showFrom} onChange={e => setForm(p => ({ ...p, showFrom: e.target.value }))} />
          </div>
          <div style={{ gridRow: 2 }}>
            <label style={s.label} htmlFor="popup-show-until">노출 종료 (선택)</label>
            <input id="popup-show-until" type="datetime-local" style={s.input} value={form.showUntil} onChange={e => setForm(p => ({ ...p, showUntil: e.target.value }))} />
          </div>
          <div style={{ gridRow: 2 }}>
            <label style={{ ...s.btn, ...s.btnPrimary, display: 'inline-block', cursor: uploading ? 'wait' : 'pointer' }}>
              {uploading ? '업로드 중...' : '이미지/영상 선택'}
              <input type="file" accept="image/*,video/mp4" onChange={handleUpload} style={{ display: 'none' }} disabled={uploading} />
            </label>
          </div>
        </div>
      </div>

      {loading ? <p style={{ color: colors.textLight, padding: 40 }}>로딩 중...</p> : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 12 }}>
          {banners.map((banner: any) => (
            <div key={banner._id} style={{ ...s.card, padding: 0, overflow: 'hidden' }}>
              {banner.video?.asset?.url ? (
                <video src={banner.video.asset.url} muted loop autoPlay playsInline aria-label={banner.altText} style={{ width: '100%', height: 200, objectFit: 'cover', display: 'block', background: '#000' }} />
              ) : banner.image?.asset?.url && (
                <img src={banner.image.asset.url} alt={banner.altText} style={{ width: '100%', height: 200, objectFit: 'cover' }} />
              )}
              <div style={{ padding: 16 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                  <span style={{ ...s.badge, background: banner.isActive ? '#dcfce7' : '#fee2e2', color: banner.isActive ? colors.green : colors.red }}>
                    {banner.isActive ? '활성화' : '비활성화'}
                  </span>
                  <span style={{ fontSize: 11, color: colors.textLight }}>{banner.linkUrl}</span>
                </div>
                <p style={{ fontSize: 12, color: colors.textLight, marginBottom: 12 }}>{banner.altText || '설명 없음'}</p>
                <PopupPeriod key={`${banner.showFrom}|${banner.showUntil}`} banner={banner} onSaved={load} />
                <div style={{ display: 'flex', gap: 8 }}>
                  <button onClick={() => toggleActive(banner._id, banner.isActive)} style={{ ...s.btn, ...s.btnOutline, padding: '4px 12px', fontSize: 11, flex: 1 }}>
                    {banner.isActive ? '비활성화' : '활성화'}
                  </button>
                  <button onClick={() => handleDelete(banner._id)} style={{ ...s.btn, ...s.btnDanger, padding: '4px 12px', fontSize: 11 }}>삭제</button>
                </div>
              </div>
            </div>
          ))}
          {banners.length === 0 && <div style={{ ...s.card, textAlign: 'center', color: colors.textLight, padding: 40 }}>등록된 팝업 배너가 없습니다</div>}
        </div>
      )}
    </div>
  );
}

export default PopupManager;
