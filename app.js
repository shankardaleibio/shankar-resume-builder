/* ==========================================================================
   SHANKAR RESUME BUILDER — BY SHANKAR DALEI
   Complete Offline-First State, 12-Template Engine, Photo Cropper & PWA Logic
   ========================================================================== */

(() => {
  'use strict';

  const STORAGE_KEY = 'shankar_resume_builder_v1';

  const DEFAULT_RESUME_DATA = {
    templateId: 'tpl-shankar-classic',
    fullName: 'SHANKAR DALEI',
    jobTitle: 'COMPUTER OPERATOR',
    address: 'AT- Badagorada dist -Nayagarh, odisha,Indian',
    mobile: '+919692552608',
    email: 'sukantidalei50@gmail.com',
    photoDataUrl: '',
    careerObjective:
      'To make contribution in the organization with best of my ability and also to Develop new skills during the interaction to achieve new heights. I am a very punctuality and decipline person and also hard work.',
    education: [
      { qualification: '10th', board: 'BSE ODISHA', year: '2021', percentage: '65' },
      { qualification: '12th PCMB', board: 'CHSE ODISHA', year: '2023', percentage: '54' },
      { qualification: 'DEGREE', board: 'UTKAL UNIVERSITY BHUBANESWAR ODISHA', year: '2026', percentage: '79' }
    ],
    skills: [
      'Basic computer skills',
      'Communication skills'
    ],
    expMode: 'fresher',
    fresherText: 'Fresher',
    experiences: [
      {
        company: 'Digital Seva Kendra',
        designation: 'Computer Operator',
        duration: '2024 - Present',
        responsibilities: 'Data entry, document digitization, online portal management, and MS Office operations.'
      }
    ],
    fatherName: 'KRUSHNA CHANDRA DALEI',
    dob: '2005-01-14',
    languages: 'Hindi & English Odia',
    gender: 'Male',
    nationality: 'Indian',
    maritalStatus: 'Single',
    declarationText:
      'I hereby declare that the above information given by me is true to the best of my knowledge.',
    declDate: '20/08/2026',
    declPlace: 'Bhubaneswar Odisha',
    signatureName: '(Shankar Dalei)'
  };

  const TEMPLATES = [
    { id: 'tpl-shankar-classic', num: 'Template 01', name: 'Shankar Classic', tag: 'Exact Uploaded CV', swatch: 'linear-gradient(90deg,#1a56db,#93c5fd)' },
    { id: 'tpl-royal-executive', num: 'Template 02', name: 'Royal Executive', tag: 'Navy & Gold Header', swatch: 'linear-gradient(90deg,#0f172a,#f59e0b)' },
    { id: 'tpl-emerald-sidebar', num: 'Template 03', name: 'Emerald Sidebar', tag: 'Two-Column Split', swatch: 'linear-gradient(90deg,#064e3b,#10b981)' },
    { id: 'tpl-slate-ats', num: 'Template 04', name: 'Minimalist ATS', tag: 'Clean Recruiter Scan', swatch: 'linear-gradient(90deg,#111827,#6b7280)' },
    { id: 'tpl-crimson-academic', num: 'Template 05', name: 'Crimson Serif', tag: 'Academic & Formal', swatch: 'linear-gradient(90deg,#881337,#fb7185)' },
    { id: 'tpl-teal-corporate', num: 'Template 06', name: 'Teal Corporate', tag: 'Modern Top Accent', swatch: 'linear-gradient(90deg,#0f766e,#2dd4bf)' },
    { id: 'tpl-indigo-split', num: 'Template 07', name: 'Indigo Right-Rail', tag: 'Asymmetric Layout', swatch: 'linear-gradient(90deg,#3730a3,#818cf8)' },
    { id: 'tpl-gold-prestige', num: 'Template 08', name: 'Gold Prestige', tag: 'Charcoal & Gold', swatch: 'linear-gradient(90deg,#18181b,#eab308)' },
    { id: 'tpl-sky-compact', num: 'Template 09', name: 'Sky Compact', tag: 'Single-Page Dense', swatch: 'linear-gradient(90deg,#0369a1,#38bdf8)' },
    { id: 'tpl-burgundy-border', num: 'Template 10', name: 'Framed Formal', tag: 'Classic Bordered CV', swatch: 'linear-gradient(90deg,#7f1d1d,#fca5a5)' },
    { id: 'tpl-violet-tech', num: 'Template 11', name: 'Violet Tech', tag: 'Digital & IT Style', swatch: 'linear-gradient(90deg,#5b21b6,#a78bfa)' },
    { id: 'tpl-govt-biodata', num: 'Template 12', name: 'Govt / PSU Biodata', tag: 'Official Exam Format', swatch: 'linear-gradient(90deg,#334155,#94a3b8)' }
  ];

  let state = loadState();
  let currentZoom = 1;
  let deferredInstallPrompt = null;
  let rawCropImage = null;

  const $ = (id) => document.getElementById(id);

  function loadState() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        return {
          ...structuredClone(DEFAULT_RESUME_DATA),
          ...parsed,
          education: Array.isArray(parsed.education) ? parsed.education : structuredClone(DEFAULT_RESUME_DATA.education),
          skills: Array.isArray(parsed.skills) ? parsed.skills : structuredClone(DEFAULT_RESUME_DATA.skills),
          experiences: Array.isArray(parsed.experiences) ? parsed.experiences : structuredClone(DEFAULT_RESUME_DATA.experiences)
        };
      }
    } catch (err) {
      console.warn('LocalStorage read failed, using defaults:', err);
    }
    return structuredClone(DEFAULT_RESUME_DATA);
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      const statusEl = $('saveStatus');
      if (statusEl) statusEl.textContent = 'Saved locally';
    } catch (err) {
      console.warn('LocalStorage write warning:', err);
      showToast('Storage nearly full — try a smaller photo if needed.');
    }
  }

  function showToast(msg) {
    const toast = $('toast');
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toast._timer);
    toast._timer = setTimeout(() => toast.classList.remove('show'), 2800);
  }

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function renderTemplateGrid() {
    const grid = $('templateGrid');
    if (!grid) return;
    grid.innerHTML = TEMPLATES.map((tpl) => {
      const active = state.templateId === tpl.id ? 'active' : '';
      return `
        <button type="button" class="tpl-card ${active}" data-tpl="${tpl.id}" role="option" aria-selected="${state.templateId === tpl.id}">
          <span class="tpl-swatch" style="background:${tpl.swatch}"></span>
          <span class="tpl-num">${tpl.num}</span>
          <span class="tpl-name">${tpl.name}</span>
          <span class="tpl-tag">${tpl.tag}</span>
        </button>
      `;
    }).join('');

    const activeObj = TEMPLATES.find((t) => t.id === state.templateId) || TEMPLATES[0];
    const badge = $('activeTemplateBadge');
    if (badge) badge.textContent = `${activeObj.num}: ${activeObj.name}`;

    grid.querySelectorAll('.tpl-card').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.templateId = btn.dataset.tpl;
        saveState();
        renderTemplateGrid();
        renderResumePreview();
        showToast(`Switched to ${btn.querySelector('.tpl-name').textContent}`);
      });
    });
  }

  function renderEducationEditor() {
    const list = $('educationList');
    if (!list) return;
    list.innerHTML = state.education.map((row, idx) => `
      <div class="repeater-card" data-edu-idx="${idx}">
        <div class="repeater-top">
          <span class="repeater-badge">Qualification #${idx + 1}</span>
          ${state.education.length > 1 ? `<button type="button" class="btn-remove-row" data-remove-edu="${idx}">Remove</button>` : ''}
        </div>
        <div class="form-grid-2">
          <div class="field-group">
            <label>Qualification</label>
            <input type="text" data-edu-field="qualification" data-idx="${idx}" value="${escapeHtml(row.qualification)}" placeholder="e.g. 10th / 12th / DEGREE" />
          </div>
          <div class="field-group">
            <label>University / Board</label>
            <input type="text" data-edu-field="board" data-idx="${idx}" value="${escapeHtml(row.board)}" placeholder="e.g. BSE ODISHA" />
          </div>
          <div class="field-group">
            <label>Passing Year</label>
            <input type="text" data-edu-field="year" data-idx="${idx}" value="${escapeHtml(row.year)}" placeholder="e.g. 2021" />
          </div>
          <div class="field-group">
            <label>Percentage / CGPA (Per %)</label>
            <input type="text" data-edu-field="percentage" data-idx="${idx}" value="${escapeHtml(row.percentage)}" placeholder="e.g. 65" />
          </div>
        </div>
      </div>
    `).join('');

    list.querySelectorAll('input[data-edu-field]').forEach((inp) => {
      inp.addEventListener('input', (e) => {
        const i = Number(e.target.dataset.idx);
        const field = e.target.dataset.eduField;
        state.education[i][field] = e.target.value;
        saveState();
        renderResumePreview();
      });
    });

    list.querySelectorAll('button[data-remove-edu]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const i = Number(btn.dataset.removeEdu);
        state.education.splice(i, 1);
        saveState();
        renderEducationEditor();
        renderResumePreview();
      });
    });
  }

  function renderSkillsEditor() {
    const list = $('skillsList');
    if (!list) return;
    list.innerHTML = state.skills.map((skill, idx) => `
      <div class="skill-row">
        <input type="text" data-skill-idx="${idx}" value="${escapeHtml(skill)}" placeholder="e.g. Basic computer skills" />
        ${state.skills.length > 1 ? `<button type="button" class="btn-remove-row" data-remove-skill="${idx}">✕</button>` : ''}
      </div>
    `).join('');

    list.querySelectorAll('input[data-skill-idx]').forEach((inp) => {
      inp.addEventListener('input', (e) => {
        const i = Number(e.target.dataset.skillIdx);
        state.skills[i] = e.target.value;
        saveState();
        renderResumePreview();
      });
    });

    list.querySelectorAll('button[data-remove-skill]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const i = Number(btn.dataset.removeSkill);
        state.skills.splice(i, 1);
        saveState();
        renderSkillsEditor();
        renderResumePreview();
      });
    });
  }

  function renderExperienceEditor() {
    const isExp = state.expMode === 'experienced';
    $('fresherBox').classList.toggle('hidden', isExp);
    $('experiencedBox').classList.toggle('hidden', !isExp);

    document.querySelectorAll('input[name="expMode"]').forEach((radio) => {
      radio.checked = radio.value === state.expMode;
    });

    const list = $('experienceList');
    if (!list) return;
    list.innerHTML = state.experiences.map((exp, idx) => `
      <div class="repeater-card">
        <div class="repeater-top">
          <span class="repeater-badge">Experience #${idx + 1}</span>
          ${state.experiences.length > 1 ? `<button type="button" class="btn-remove-row" data-remove-exp="${idx}">Remove</button>` : ''}
        </div>
        <div class="form-grid-2">
          <div class="field-group">
            <label>Company / Organization</label>
            <input type="text" data-exp-field="company" data-idx="${idx}" value="${escapeHtml(exp.company)}" placeholder="Company Name" />
          </div>
          <div class="field-group">
            <label>Job Designation</label>
            <input type="text" data-exp-field="designation" data-idx="${idx}" value="${escapeHtml(exp.designation)}" placeholder="Job Role" />
          </div>
          <div class="field-group span-2">
            <label>Duration</label>
            <input type="text" data-exp-field="duration" data-idx="${idx}" value="${escapeHtml(exp.duration)}" placeholder="e.g. Jan 2024 - Dec 2025" />
          </div>
          <div class="field-group span-2">
            <label>Key Responsibilities</label>
            <textarea rows="2" data-exp-field="responsibilities" data-idx="${idx}" placeholder="Describe your work...">${escapeHtml(exp.responsibilities)}</textarea>
          </div>
        </div>
      </div>
    `).join('');

    list.querySelectorAll('[data-exp-field]').forEach((el) => {
      el.addEventListener('input', (e) => {
        const i = Number(e.target.dataset.idx);
        const field = e.target.dataset.expField;
        state.experiences[i][field] = e.target.value;
        saveState();
        renderResumePreview();
      });
    });

    list.querySelectorAll('button[data-remove-exp]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const i = Number(btn.dataset.removeExp);
        state.experiences.splice(i, 1);
        saveState();
        renderExperienceEditor();
        renderResumePreview();
      });
    });
  }

  const DIRECT_FIELDS = [
    'fullName', 'jobTitle', 'address', 'mobile', 'email',
    'careerObjective', 'fresherText', 'fatherName', 'dob',
    'languages', 'gender', 'nationality', 'maritalStatus',
    'declarationText', 'declDate', 'declPlace', 'signatureName'
  ];

  function populateFormFromState() {
    DIRECT_FIELDS.forEach((id) => {
      const el = $(id);
      if (el) el.value = state[id] ?? '';
    });

    updateEditorPhotoUI();
    renderTemplateGrid();
    renderEducationEditor();
    renderSkillsEditor();
    renderExperienceEditor();
    renderResumePreview();
  }

  function updateEditorPhotoUI() {
    const img = $('editorPhotoPreview');
    const ph = $('editorPhotoPlaceholder');
    const btnCrop = $('btnCropPhoto');
    const btnRem = $('btnRemovePhoto');

    if (state.photoDataUrl) {
      img.src = state.photoDataUrl;
      img.classList.remove('hidden');
      ph.classList.add('hidden');
      btnCrop.classList.remove('hidden');
      btnRem.classList.remove('hidden');
    } else {
      img.src = '';
      img.classList.add('hidden');
      ph.classList.remove('hidden');
      btnCrop.classList.add('hidden');
      btnRem.classList.add('hidden');
    }
  }

  function bindFormEvents() {
    DIRECT_FIELDS.forEach((id) => {
      const el = $(id);
      if (!el) return;
      const evt = el.tagName === 'SELECT' ? 'change' : 'input';
      el.addEventListener(evt, () => {
        state[id] = el.value;
        saveState();
        renderResumePreview();
      });
    });

    document.querySelectorAll('input[name="expMode"]').forEach((radio) => {
      radio.addEventListener('change', (e) => {
        state.expMode = e.target.value;
        saveState();
        renderExperienceEditor();
        renderResumePreview();
      });
    });

    $('btnAddEdu').addEventListener('click', () => {
      state.education.push({ qualification: '', board: '', year: '', percentage: '' });
      saveState();
      renderEducationEditor();
      renderResumePreview();
    });

    $('btnAddSkill').addEventListener('click', () => {
      state.skills.push('');
      saveState();
      renderSkillsEditor();
      renderResumePreview();
    });

    $('btnAddExp').addEventListener('click', () => {
      state.experiences.push({ company: '', designation: '', duration: '', responsibilities: '' });
      saveState();
      renderExperienceEditor();
      renderResumePreview();
    });

    $('photoInput').addEventListener('change', (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
        const img = new Image();
        img.onload = () => {
          rawCropImage = img;
          state.photoDataUrl = generateCroppedDataUrl(img, 1, 0, 0);
          saveState();
          updateEditorPhotoUI();
          renderResumePreview();
          openCropModal();
        };
        img.src = ev.target.result;
      };
      reader.readAsDataURL(file);
      e.target.value = '';
    });

    $('btnCropPhoto').addEventListener('click', () => {
      if (!state.photoDataUrl) return;
      const img = new Image();
      img.onload = () => {
        rawCropImage = img;
        openCropModal();
      };
      img.src = state.photoDataUrl;
    });

    $('btnRemovePhoto').addEventListener('click', () => {
      state.photoDataUrl = '';
      saveState();
      updateEditorPhotoUI();
      renderResumePreview();
      showToast('Profile photo removed');
    });

    ['cropZoom', 'cropX', 'cropY'].forEach((id) => {
      $(id).addEventListener('input', drawCropCanvas);
    });

    $('btnCloseCrop').addEventListener('click', () => $('cropModal').classList.add('hidden'));

    $('btnApplyCrop').addEventListener('click', () => {
      if (rawCropImage) {
        const z = parseFloat($('cropZoom').value);
        const x = parseFloat($('cropX').value);
        const y = parseFloat($('cropY').value);
        state.photoDataUrl = generateCroppedDataUrl(rawCropImage, z, x, y);
        saveState();
        updateEditorPhotoUI();
        renderResumePreview();
        showToast('Passport photo updated');
      }
      $('cropModal').classList.add('hidden');
    });

    $('btnNewResume').addEventListener('click', () => {
      if (confirm('Load Shankar Dalei default sample resume? Current edits will be replaced.')) {
        state = structuredClone(DEFAULT_RESUME_DATA);
        saveState();
        populateFormFromState();
        showToast('Default sample resume loaded');
      }
    });

    $('btnResetResume').addEventListener('click', () => {
      if (confirm('Clear all fields to start a blank resume?')) {
        state = {
          templateId: state.templateId,
          fullName: '',
          jobTitle: '',
          address: '',
          mobile: '',
          email: '',
          photoDataUrl: '',
          careerObjective: '',
          education: [{ qualification: '', board: '', year: '', percentage: '' }],
          skills: [''],
          expMode: 'fresher',
          fresherText: 'Fresher',
          experiences: [{ company: '', designation: '', duration: '', responsibilities: '' }],
          fatherName: '',
          dob: '',
          languages: '',
          gender: 'Male',
          nationality: 'Indian',
          maritalStatus: 'Single',
          declarationText: 'I hereby declare that the above information given by me is true to the best of my knowledge.',
          declDate: '',
          declPlace: '',
          signatureName: ''
        };
        saveState();
        populateFormFromState();
        showToast('All fields cleared');
      }
    });

    const triggerPdfPrint = () => {
      const prevTitle = document.title;
      const safeName = (state.fullName || 'Resume').trim().replace(/[^a-zA-Z0-9_-]+/g, '_');
      document.title = `${safeName}_Resume`;
      switchMobileView('preview');
      setTimeout(() => {
        window.print();
        document.title = prevTitle;
      }, 120);
    };

    $('btnPrintPdf').addEventListener('click', triggerPdfPrint);
    $('btnPrintPdf2').addEventListener('click', triggerPdfPrint);

    $('btnSharePdf').addEventListener('click', async () => {
      const shareText = `${state.fullName || 'Candidate'} — ${state.jobTitle || 'Resume'}\nMobile: ${state.mobile}\nEmail: ${state.email}\nCreated with Shankar Resume Builder`;
      if (navigator.share) {
        try {
          await navigator.share({
            title: `${state.fullName || 'My'} Resume`,
            text: shareText,
            url: window.location.href
          });
        } catch (err) {
          if (err.name !== 'AbortError') showToast('Share cancelled');
        }
      } else {
        try {
          await navigator.clipboard.writeText(shareText);
          showToast('Resume summary copied to clipboard! Use Download PDF to save file.');
        } catch {
          showToast('Use Download PDF / Print to save and share your PDF.');
        }
      }
    });

    $('btnZoomIn').addEventListener('click', () => setZoom(Math.min(1.4, +(currentZoom + 0.1).toFixed(2))));
    $('btnZoomOut').addEventListener('click', () => setZoom(Math.max(0.45, +(currentZoom - 0.1).toFixed(2))));
    $('btnZoomFit').addEventListener('click', autoFitZoom);

    document.querySelectorAll('.tab-btn').forEach((btn) => {
      btn.addEventListener('click', () => switchMobileView(btn.dataset.view));
    });
  }

  function openCropModal() {
    $('cropZoom').value = '1';
    $('cropX').value = '0';
    $('cropY').value = '0';
    $('cropModal').classList.remove('hidden');
    drawCropCanvas();
  }

  function drawCropCanvas() {
    if (!rawCropImage) return;
    const canvas = $('cropCanvas');
    const ctx = canvas.getContext('2d');
    const z = parseFloat($('cropZoom').value);
    const offsetX = parseFloat($('cropX').value);
    const offsetY = parseFloat($('cropY').value);

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const scale = Math.max(canvas.width / rawCropImage.width, canvas.height / rawCropImage.height) * z;
    const drawW = rawCropImage.width * scale;
    const drawH = rawCropImage.height * scale;
    const dx = (canvas.width - drawW) / 2 + offsetX;
    const dy = (canvas.height - drawH) / 2 + offsetY;
    ctx.drawImage(rawCropImage, dx, dy, drawW, drawH);
  }

  function generateCroppedDataUrl(img, zoom, offsetX, offsetY) {
    const out = document.createElement('canvas');
    out.width = 300;
    out.height = 375;
    const ctx = out.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, out.width, out.height);
    const scale = Math.max(out.width / img.width, out.height / img.height) * zoom;
    const drawW = img.width * scale;
    const drawH = img.height * scale;
    const factor = out.width / 240;
    const dx = (out.width - drawW) / 2 + offsetX * factor;
    const dy = (out.height - drawH) / 2 + offsetY * factor;
    ctx.drawImage(img, dx, dy, drawW, drawH);
    return out.toDataURL('image/jpeg', 0.88);
  }

  function setZoom(val) {
    currentZoom = val;
    document.documentElement.style.setProperty('--preview-zoom', String(currentZoom));
    $('zoomLabel').textContent = `${Math.round(currentZoom * 100)}%`;
  }

  function autoFitZoom() {
    const viewport = $('a4Viewport');
    if (!viewport) return;
    const availW = viewport.clientWidth - 16;
    const a4Px = 794;
    if (availW > 0 && availW < a4Px) {
      setZoom(Math.max(0.42, +(availW / a4Px).toFixed(2)));
    } else {
      setZoom(1);
    }
  }

  function switchMobileView(view) {
    const editorPane = $('editorPane');
    const previewPane = $('previewPane');
    const tplSec = $('templateSection');

    document.querySelectorAll('.tab-btn').forEach((b) => {
      b.classList.toggle('active', b.dataset.view === view);
    });

    if (view === 'preview') {
      editorPane.classList.remove('active-mobile-pane');
      previewPane.classList.add('active-mobile-pane');
      autoFitZoom();
    } else {
      previewPane.classList.remove('active-mobile-pane');
      editorPane.classList.add('active-mobile-pane');
      if (view === 'templates' && tplSec) {
        tplSec.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  }

  function buildEducationTableHTML(tableClass = 'cv-edu-table') {
    const rows = state.education
      .filter((r) => r.qualification || r.board || r.year || r.percentage)
      .map((r, i) => `
        <tr>
          <td>${i + 1}</td>
          <td>${escapeHtml(r.qualification)}</td>
          <td>${escapeHtml(r.board)}</td>
          <td>${escapeHtml(r.year)}</td>
          <td>${escapeHtml(r.percentage)}</td>
        </tr>
      `).join('');

    return `
      <table class="${tableClass}">
        <thead>
          <tr>
            <th style="width:9%;">S.No.</th>
            <th style="width:23%;">Qualification</th>
            <th style="width:42%;">University / Board</th>
            <th style="width:13%;">Year</th>
            <th style="width:13%;">Per %</th>
          </tr>
        </thead>
        <tbody>
          ${rows || '<tr><td colspan="5" style="text-align:center;color:#94a3b8;">Add academic qualifications in the editor</td></tr>'}
        </tbody>
      </table>
    `;
  }

  function buildSkillsHTML(listClass = 'cv-simple-list') {
    const items = state.skills.filter((s) => s && s.trim() !== '');
    if (!items.length) return '<p class="cv-objective-text">No skills added yet.</p>';
    return `<ul class="${listClass}">${items.map((s) => `<li>${escapeHtml(s)}</li>`).join('')}</ul>`;
  }

  function buildExperienceHTML() {
    if (state.expMode === 'fresher') {
      return `<div class="cv-objective-text">${escapeHtml(state.fresherText || 'Fresher')}</div>`;
    }
    const valid = state.experiences.filter((e) => e.company || e.designation || e.duration || e.responsibilities);
    if (!valid.length) return '<div class="cv-objective-text">Fresher</div>';
    return valid.map((e) => `
      <div class="cv-exp-item">
        <div class="cv-exp-head">${escapeHtml(e.designation)}${e.company ? ` — ${escapeHtml(e.company)}` : ''}</div>
        ${e.duration ? `<div class="cv-exp-meta">${escapeHtml(e.duration)}</div>` : ''}
        ${e.responsibilities ? `<div class="cv-objective-text">${escapeHtml(e.responsibilities)}</div>` : ''}
      </div>
    `).join('');
  }

  function buildPersonalTableHTML() {
    const pairs = [
      ["Father's Name", state.fatherName],
      ['Date of Birth', state.dob],
      ['Language Known', state.languages],
      ['Gender', state.gender],
      ['Nationality', state.nationality],
      ['Marital Status', state.maritalStatus]
    ];
    return `
      <table class="cv-personal-table">
        <tbody>
          ${pairs.map(([k, v]) => `
            <tr>
              <td class="p-key">${escapeHtml(k)}</td>
              <td class="p-sep">:</td>
              <td class="p-val">${escapeHtml(v)}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    `;
  }

  function buildSignoffHTML() {
    return `
      <div class="cv-signoff">
        <div class="cv-signoff-left">
          <div>Date : ${escapeHtml(state.declDate)}</div>
          <div>Place : ${escapeHtml(state.declPlace)}</div>
        </div>
        <div class="cv-signoff-right">
          ${escapeHtml(state.signatureName)}
        </div>
      </div>
    `;
  }

  function renderTemplateShankarClassic() {
    const photoHtml = state.photoDataUrl
      ? `<img src="${state.photoDataUrl}" alt="Candidate Passport Photo" />`
      : `<div class="cv-photo-empty">Passport<br/>Photo</div>`;

    return `
      <h1 class="cv-top-title">RESUME</h1>

      <div class="cv-header-grid">
        <div class="cv-header-info">
          <h2 class="cv-candidate-name">${escapeHtml(state.fullName || 'YOUR FULL NAME')}</h2>
          <div class="cv-job-title">${escapeHtml(state.jobTitle || 'JOB TITLE')}</div>
          <div class="cv-contact-line">${escapeHtml(state.address)}</div>
          <div class="cv-contact-line"><span class="cv-contact-label">Mob No. :</span> ${escapeHtml(state.mobile)}</div>
          <div class="cv-contact-line"><span class="cv-contact-label">Email Id :</span> ${escapeHtml(state.email)}</div>
        </div>
        <div class="cv-photo-box">
          ${photoHtml}
        </div>
      </div>

      <section class="cv-section">
        <div class="cv-section-bar">CAREER OBJECTIVE</div>
        <p class="cv-objective-text">${escapeHtml(state.careerObjective)}</p>
      </section>

      <section class="cv-section">
        <div class="cv-section-bar">ACADEMIC QUALIFICATION</div>
        ${buildEducationTableHTML('cv-edu-table')}
      </section>

      <section class="cv-section">
        <div class="cv-section-bar">SKILLS / OTHER QUALIFICATION</div>
        ${buildSkillsHTML('cv-simple-list')}
      </section>

      <section class="cv-section">
        <div class="cv-section-bar">WORK EXPERIENCE</div>
        ${buildExperienceHTML()}
      </section>

      <section class="cv-section">
        <div class="cv-section-bar">PERSONAL INFORMATION</div>
        ${buildPersonalTableHTML()}
      </section>

      <section class="cv-section">
        <div class="cv-section-bar">DECLARATION</div>
        <p class="cv-objective-text">${escapeHtml(state.declarationText)}</p>
      </section>

      ${buildSignoffHTML()}
    `;
  }

  function renderAlternativeTemplate(tplId) {
    const photoTag = state.photoDataUrl
      ? `<img src="${state.photoDataUrl}" alt="Photo" class="alt-photo" />`
      : '';

    const coreSections = (secClass) => `
      <div class="${secClass}">Career Objective</div>
      <p class="cv-objective-text">${escapeHtml(state.careerObjective)}</p>
      <div class="${secClass}">Academic Qualification</div>
      ${buildEducationTableHTML('alt-table')}
      <div class="${secClass}">Skills / Other Qualification</div>
      ${buildSkillsHTML('cv-simple-list')}
      <div class="${secClass}">Work Experience</div>
      ${buildExperienceHTML()}
      <div class="${secClass}">Personal Information</div>
      ${buildPersonalTableHTML()}
      <div class="${secClass}">Declaration</div>
      <p class="cv-objective-text">${escapeHtml(state.declarationText)}</p>
      ${buildSignoffHTML()}
    `;

    if (tplId === 'tpl-royal-executive') {
      return `
        <div class="alt-banner">
          <div>
            <h1>${escapeHtml(state.fullName)}</h1>
            <div class="role">${escapeHtml(state.jobTitle)}</div>
            <div class="meta">
              ${escapeHtml(state.address)}<br/>
              Mob: ${escapeHtml(state.mobile)} | Email: ${escapeHtml(state.email)}
            </div>
          </div>
          ${photoTag}
        </div>
        <div class="alt-body">${coreSections('alt-sec-title')}</div>
      `;
    }

    if (tplId === 'tpl-emerald-sidebar') {
      return `
        <div class="side-col">
          ${state.photoDataUrl ? `<img src="${state.photoDataUrl}" alt="Photo" style="width:100%;max-width:36mm;height:44mm;object-fit:cover;border:2px solid #6ee7b7;border-radius:6px;margin-bottom:10px;" />` : ''}
          <h2 style="margin:0;font-size:14pt;line-height:1.2;">${escapeHtml(state.fullName)}</h2>
          <div style="color:#6ee7b7;font-size:9pt;font-weight:700;margin:4px 0 10px;">${escapeHtml(state.jobTitle)}</div>
          <div class="side-title">Contact</div>
          <div style="font-size:8.3pt;line-height:1.5;">
            <div>${escapeHtml(state.mobile)}</div>
            <div style="word-break:break-all;">${escapeHtml(state.email)}</div>
            <div style="margin-top:4px;">${escapeHtml(state.address)}</div>
          </div>
          <div class="side-title">Skills</div>
          <ul style="padding-left:14px;margin:0;font-size:8.5pt;line-height:1.5;">
            ${state.skills.filter(Boolean).map((s) => `<li>${escapeHtml(s)}</li>`).join('')}
          </ul>
          <div class="side-title">Languages</div>
          <div style="font-size:8.5pt;">${escapeHtml(state.languages)}</div>
        </div>
        <div class="main-col">
          <div class="main-title">Career Objective</div>
          <p class="cv-objective-text">${escapeHtml(state.careerObjective)}</p>
          <div class="main-title">Academic Qualification</div>
          ${buildEducationTableHTML('alt-table')}
          <div class="main-title">Work Experience</div>
          ${buildExperienceHTML()}
          <div class="main-title">Personal Information</div>
          ${buildPersonalTableHTML()}
          <div class="main-title">Declaration</div>
          <p class="cv-objective-text">${escapeHtml(state.declarationText)}</p>
          ${buildSignoffHTML()}
        </div>
      `;
    }

    if (tplId === 'tpl-slate-ats') {
      return `
        <div class="ats-head">
          <div>
            <h1>${escapeHtml(state.fullName)}</h1>
            <div style="font-weight:700;color:#374151;margin:3px 0;">${escapeHtml(state.jobTitle)}</div>
            <div style="font-size:8.8pt;color:#4b5563;">${escapeHtml(state.address)} • ${escapeHtml(state.mobile)} • ${escapeHtml(state.email)}</div>
          </div>
          ${photoTag}
        </div>
        ${coreSections('ats-sec')}
      `;
    }

    if (tplId === 'tpl-crimson-academic') {
      return `
        <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:2px solid #881337;padding-bottom:10px;margin-bottom:10px;">
          <div>
            <h1 style="margin:0;color:#881337;font-size:19pt;">${escapeHtml(state.fullName)}</h1>
            <div style="font-weight:700;color:#4c0519;font-size:10pt;">${escapeHtml(state.jobTitle)}</div>
            <div style="font-family:Inter,sans-serif;font-size:8.8pt;color:#4b5563;margin-top:4px;">
              ${escapeHtml(state.address)} | ${escapeHtml(state.mobile)} | ${escapeHtml(state.email)}
            </div>
          </div>
          ${photoTag}
        </div>
        <div class="acad-body">${coreSections('acad-sec')}</div>
      `;
    }

    if (tplId === 'tpl-teal-corporate') {
      return `
        <div class="corp-top">
          <div>
            <h1 style="margin:0;color:#0f766e;font-size:18pt;">${escapeHtml(state.fullName)}</h1>
            <div style="font-weight:700;color:#115e59;margin:2px 0 5px;">${escapeHtml(state.jobTitle)}</div>
            <div style="font-size:8.8pt;color:#334155;">${escapeHtml(state.address)}<br/>Mob: ${escapeHtml(state.mobile)} | Email: ${escapeHtml(state.email)}</div>
          </div>
          ${photoTag}
        </div>
        ${coreSections('corp-sec')}
      `;
    }

    if (tplId === 'tpl-indigo-split') {
      return `
        <div class="left-main">
          <h1 style="margin:0;color:#312e81;font-size:18pt;">${escapeHtml(state.fullName)}</h1>
          <div style="font-weight:700;color:#4338ca;margin:3px 0 10px;">${escapeHtml(state.jobTitle)}</div>
          <div class="ind-sec">Career Objective</div>
          <p class="cv-objective-text">${escapeHtml(state.careerObjective)}</p>
          <div class="ind-sec">Academic Qualification</div>
          ${buildEducationTableHTML('alt-table')}
          <div class="ind-sec">Work Experience</div>
          ${buildExperienceHTML()}
          <div class="ind-sec">Declaration</div>
          <p class="cv-objective-text">${escapeHtml(state.declarationText)}</p>
          ${buildSignoffHTML()}
        </div>
        <div class="right-side">
          ${photoTag}
          <div class="ind-sec">Contact</div>
          <div style="font-size:8.4pt;line-height:1.5;">
            <div><strong>Mob:</strong> ${escapeHtml(state.mobile)}</div>
            <div style="word-break:break-all;"><strong>Email:</strong> ${escapeHtml(state.email)}</div>
            <div><strong>Address:</strong> ${escapeHtml(state.address)}</div>
          </div>
          <div class="ind-sec">Skills</div>
          ${buildSkillsHTML('cv-simple-list')}
          <div class="ind-sec">Personal Info</div>
          <div style="font-size:8.3pt;line-height:1.55;">
            <div><strong>Father:</strong> ${escapeHtml(state.fatherName)}</div>
            <div><strong>DOB:</strong> ${escapeHtml(state.dob)}</div>
            <div><strong>Gender:</strong> ${escapeHtml(state.gender)}</div>
            <div><strong>Status:</strong> ${escapeHtml(state.maritalStatus)}</div>
            <div><strong>Nationality:</strong> ${escapeHtml(state.nationality)}</div>
            <div><strong>Languages:</strong> ${escapeHtml(state.languages)}</div>
          </div>
        </div>
      `;
    }

    if (tplId === 'tpl-gold-prestige') {
      return `
        <div class="prestige-head">
          <div>
            <h1 style="margin:0;color:#facc15;font-size:19pt;">${escapeHtml(state.fullName)}</h1>
            <div style="font-weight:700;color:#e4e4e7;margin:3px 0 6px;">${escapeHtml(state.jobTitle)}</div>
            <div style="font-size:8.6pt;color:#a1a1aa;">${escapeHtml(state.address)} • ${escapeHtml(state.mobile)} • ${escapeHtml(state.email)}</div>
          </div>
          ${photoTag}
        </div>
        <div style="padding:11mm 15mm;">${coreSections('prestige-sec')}</div>
      `;
    }

    if (tplId === 'tpl-sky-compact') {
      return `
        <div class="sky-head">
          <div>
            <h1 style="margin:0;color:#0369a1;font-size:17pt;">${escapeHtml(state.fullName)}</h1>
            <div style="font-weight:700;color:#0c4a6e;">${escapeHtml(state.jobTitle)}</div>
            <div style="font-size:8.5pt;color:#334155;">${escapeHtml(state.address)} | ${escapeHtml(state.mobile)} | ${escapeHtml(state.email)}</div>
          </div>
          ${photoTag}
        </div>
        ${coreSections('sky-sec')}
      `;
    }

    if (tplId === 'tpl-burgundy-border') {
      return `
        <div class="inner-frame">
          <div style="text-align:center;font-weight:800;color:#7f1d1d;font-size:14pt;margin-bottom:8px;">CURRICULUM VITAE</div>
          <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1.5px solid #991b1b;padding-bottom:8px;margin-bottom:8px;">
            <div>
              <h2 style="margin:0;color:#7f1d1d;font-size:16pt;">${escapeHtml(state.fullName)}</h2>
              <div style="font-weight:700;font-size:9.5pt;">${escapeHtml(state.jobTitle)}</div>
              <div style="font-size:8.6pt;color:#374151;">${escapeHtml(state.address)}<br/>Mob: ${escapeHtml(state.mobile)} | Email: ${escapeHtml(state.email)}</div>
            </div>
            ${photoTag}
          </div>
          ${coreSections('burg-sec')}
        </div>
      `;
    }

    if (tplId === 'tpl-violet-tech') {
      return `
        <div class="vio-head">
          <div>
            <h1 style="margin:0;color:#5b21b6;font-size:18pt;">${escapeHtml(state.fullName)}</h1>
            <div style="font-weight:700;color:#6d28d9;margin:2px 0 5px;">${escapeHtml(state.jobTitle)}</div>
            <div style="font-size:8.6pt;color:#475569;">${escapeHtml(state.address)} | ${escapeHtml(state.mobile)} | ${escapeHtml(state.email)}</div>
          </div>
          ${photoTag}
        </div>
        ${coreSections('vio-sec')}
      `;
    }

    return `
      <div class="govt-title">BIO-DATA / RESUME</div>
      <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:10px;">
        <div style="font-size:10pt;line-height:1.55;">
          <div><strong>Name:</strong> ${escapeHtml(state.fullName)}</div>
          <div><strong>Post Applied For:</strong> ${escapeHtml(state.jobTitle)}</div>
          <div><strong>Address:</strong> ${escapeHtml(state.address)}</div>
          <div><strong>Mobile No.:</strong> ${escapeHtml(state.mobile)}</div>
          <div><strong>Email ID:</strong> ${escapeHtml(state.email)}</div>
        </div>
        ${photoTag}
      </div>
      ${coreSections('govt-sec')}
    `;
  }

  function renderResumePreview() {
    const sheet = $('resumeSheet');
    if (!sheet) return;
    sheet.className = `resume-sheet ${state.templateId}`;
    sheet.dataset.template = state.templateId;

    if (state.templateId === 'tpl-shankar-classic') {
      sheet.innerHTML = renderTemplateShankarClassic();
    } else {
      sheet.innerHTML = renderAlternativeTemplate(state.templateId);
    }
  }

  function initPwa() {
    if ('serviceWorker' in navigator) {
      window.addEventListener('load', () => {
        navigator.serviceWorker.register('./sw.js').catch((err) => {
          console.warn('SW registration skipped/failed:', err);
        });
      });
    }

    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      deferredInstallPrompt = e;
      const btn = $('btnInstallPwa');
      if (btn) btn.classList.remove('hidden');
    });

    const installBtn = $('btnInstallPwa');
    if (installBtn) {
      installBtn.addEventListener('click', async () => {
        if (!deferredInstallPrompt) return;
        deferredInstallPrompt.prompt();
        const { outcome } = await deferredInstallPrompt.userChoice;
        if (outcome === 'accepted') {
          showToast('Shankar Resume Builder installed!');
          installBtn.classList.add('hidden');
        }
        deferredInstallPrompt = null;
      });
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    bindFormEvents();
    populateFormFromState();
    autoFitZoom();
    initPwa();
    window.addEventListener('resize', () => {
      if (window.innerWidth <= 1120) autoFitZoom();
    });
  });
})();
