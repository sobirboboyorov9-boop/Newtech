// DDC-CWICR-OE: DataDrivenConstruction · OpenConstructionERP
// Copyright (c) 2026 Artem Boiko / DataDrivenConstruction
// Multilingual dictionary for Road Construction Management System (en, ru, uz)

import i18n from 'i18next';

export const roadConstructionTranslations = {
  en: {
    sidebar: {
      group: {
        road_construction: '🛣️ Road Construction (A-380)',
        road_dashboard: 'Dashboard',
        road_map: 'Road Map',
        road_workforce: 'Workforce & Attendance',
        road_equipment: 'Equipment',
        road_materials: 'Materials & Asphalt',
        road_quality: 'Quality Control',
        road_daily_reports: 'Daily Reports',
      },
    },
    menu_layout: {
      mode_road_construction: 'Road Construction',
    },
    onboarding: {
      company_road_contractor: 'Road Contractor',
    },
    workspace: {
      section: {
        road_command: 'Command',
        road_construction: 'Construction',
        road_resources: 'Resources',
        road_quality: 'Quality & Safety',
      },
    },
    road: {
      title: 'Road Construction Management',
      subtitle: 'A-380 Highway km 673-698 (KRP/OCB/IQCBS-01)',
      project_code: 'Project Code',
      contract_duration: 'Contract Duration',
      days: 'days',
      days_remaining: 'days remaining',
      target_completion: 'Target Completion',
      reference_date: 'Reference Date',
      main_road: 'Main 4-lane Highway (25 km)',
      village_road: 'Village Connection Road (4 km)',
      dual_stationing: 'Dual Stationing System',
      highway_km: 'Highway Km',
      project_chainage: 'Project Chainage (PK)',
      
      // Navigation
      nav_overview: 'Overview',
      nav_daily_reports: 'Daily Reports',
      nav_workforce: 'Workforce',
      nav_smart_tabel: 'Smart Tabel',
      nav_equipment: 'Equipment',
      nav_road_map: 'Road Map',
      nav_boq_progress: 'BOQ & Progress',
      nav_asphalt_materials: 'Asphalt & Materials',
      nav_rfi_inspections: 'RFI & Inspections',
      nav_quality_control: 'Quality Control',
      nav_safety: 'Safety',
      nav_issues: 'Issues',
      nav_documents: 'Documents',
      nav_reports: 'Reports',
      nav_settings: 'Settings',
      nav_inspections: 'Inspections & RFI',
      nav_quality: 'Quality Control',

      // Nav help tooltips
      nav_smart_tabel_help: 'Six-column attendance grid with approval workflow',
      nav_road_map_help: 'Chainage-based progress and dual-direction PK map',
      nav_boq_progress_help: 'Bill of quantities with 77 road-construction items',
      nav_workforce_help: 'Personnel register and daily attendance',
      nav_equipment_help: '111-machine register with utilisation tracking',
      nav_asphalt_materials_help: 'Asphalt tonnage, mix types and material logistics',
      nav_inspections_help: '84 inspection points + RFI tracking',
      nav_quality_help: 'Lab tests, tolerances and construction control journal',
      nav_safety_help: 'HSE incidents, toolbox talks and safety checklists',
      nav_issues_help: 'Open site issues with priority and assignment',
      nav_documents_help: 'Project drawings, specifications and correspondence',
      nav_reports_help: 'Excel report generator and analytics dashboards',

      // Workspace section labels
      workspace_section_command: 'Command',
      workspace_section_construction: 'Construction',
      workspace_section_resources: 'Resources',
      workspace_section_quality: 'Quality & Safety',

      // Dashboard
      dashboard_title: 'Road Construction Control Center',
      kpi_workforce_present: 'Workforce Present Today',
      kpi_workforce_subtitle: '147 monthly timesheet vs 182 daily roster',
      kpi_equipment_active: 'Active Fleet on Site',
      kpi_equipment_total: 'Total Registered Machines',
      kpi_progress_today: "Today's Construction Progress",
      kpi_asphalt_placed: 'Asphalt Placed Today',
      kpi_pending_inspections: 'Pending Inspections & RFIs',
      kpi_open_issues: 'Open Punchlist Defects',
      kpi_boq_progress: 'Contract BOQ Execution',

      // Smart Tabel
      tabel_title: 'Smart Tabel — Workforce & Attendance',
      tabel_discrepancy_alert: 'Data Integrity Alert: The monthly timesheet contains ~147 workers, while the daily roster reports 182 personnel. These are separate datasets. Automated merging is strictly blocked to maintain compliance; verification required.',
      tabel_month: 'Reporting Month',
      tabel_department: 'Department / Section',
      tabel_search: 'Search worker or profession...',
      tabel_legend_0: '0: Explicit Zero Hours',
      tabel_legend_blank: 'Blank: Unrecorded',
      tabel_legend_p: 'П: Absence (Unexcused)',
      tabel_legend_a: 'А: Transferred / Business Trip',
      tabel_legend_u: 'У: Terminated / Relieved',
      tabel_signatories_title: 'Six-Level Signatory Approval Workflow',
      tabel_export_excel: 'Export Official Timesheet (Excel)',
      tabel_anomaly_check: 'Automatic Discrepancy Checks',

      // Road Map
      map_title: 'Road PK Chainage Interactive Map',
      map_search_pk: 'Jump to Chainage (e.g. PK115+00)...',
      map_layer_fleet: 'Fleet & Equipment',
      map_layer_paving: 'Asphalt Workfronts',
      map_layer_inspections: 'Quality Test Points',
      map_layer_defects: 'Defects & Punchlist',
      map_approx_note: 'Approximate chainage-based positioning applied.',

      // Asphalt & Materials
      materials_title: 'Asphalt & Materials Logistics Ledger',
      stage_dispatched: 'Dispatched from Plant',
      stage_received: 'Received at Site',
      stage_accepted: 'Accepted by Lab',
      stage_used: 'Used in Construction',
      stage_remaining: 'Remaining Stock',
      asphalt_deliveries: 'Asphalt Concrete Batch Deliveries',
      batch_no: 'Batch No',
      mix_type: 'Mix Type',
      truck_plate: 'Truck Plate',
      temp_dispatch: 'Plant Temp (°C)',
      temp_placement: 'Placement Temp (°C)',
      temp_finish: 'Finish Temp (°C)',
      station_placed: 'Station (PK)',
      paving_layer: 'Paving Layer',

      // Daily Reports
      daily_reports_title: 'Site Daily Diary & Operations Hub',
      weather_summary: 'Weather & Climate Conditions',
      road_layers_progress: 'Pavement Layer Progress',
    },
  },
  ru: {
    sidebar: {
      group: {
        road_construction: 'Дорожное строительство (А-380)',
        road_dashboard: 'Панель управления',
        road_map: 'Карта трассы',
        road_workforce: 'Персонал и табель',
        road_equipment: 'Техника',
        road_materials: 'Материалы и асфальт',
        road_quality: 'Контроль качества',
        road_daily_reports: 'Ежедневные отчеты',
      },
    },
    menu_layout: {
      mode_road_construction: 'Дорожное строительство',
    },
    onboarding: {
      company_road_contractor: 'Дорожный подрядчик',
    },
    workspace: {
      section: {
        road_command: 'Командный центр',
        road_construction: 'Строительство',
        road_resources: 'Ресурсы',
        road_quality: 'Качество и охрана труда',
      },
    },
    road: {
      title: 'Управление дорожным строительством',
      subtitle: 'Автодорога А-380 км 673-698 (KRP/OCB/IQCBS-01)',
      project_code: 'Шифр проекта',
      contract_duration: 'Срок контракта',
      days: 'дней',
      days_remaining: 'дней до завершения',
      target_completion: 'Плановое завершение',
      reference_date: 'Опорная дата отчета',
      main_road: 'Основная 4-полосная дорога (25 км)',
      village_road: 'Подъездная сельская дорога (4 км)',
      dual_stationing: 'Двойная система пикетажа',
      highway_km: 'Километраж трассы (км)',
      project_chainage: 'Проектный пикетаж (ПК)',

      // Navigation
      nav_overview: 'Обзор',
      nav_daily_reports: 'Ежедневные отчеты',
      nav_workforce: 'Персонал',
      nav_smart_tabel: 'Смарт Табель',
      nav_equipment: 'Техника и флот',
      nav_road_map: 'Карта трассы (ПК)',
      nav_boq_progress: 'ВОР и прогресс',
      nav_asphalt_materials: 'Асфальт и материалы',
      nav_rfi_inspections: 'Запросы (RFI) и инспекции',
      nav_quality_control: 'Контроль качества',
      nav_safety: 'Охрана труда и ТБ',
      nav_issues: 'Замечания и дефекты',
      nav_documents: 'Документы',
      nav_reports: 'Отчеты',
      nav_settings: 'Настройки',
      nav_inspections: 'Инспекции и RFI',
      nav_quality: 'Контроль качества',

      // Nav help tooltips (ru)
      nav_smart_tabel_help: 'Шестиколоночный табель с маршрутом утверждения',
      nav_road_map_help: 'Прогресс по пикетажу и двусторонняя карта ПК',
      nav_boq_progress_help: 'Ведомость объемов работ (77 позиций)',
      nav_workforce_help: 'Реестр персонала и суточный учет',
      nav_equipment_help: 'Реестр 111 единиц техники с учетом использования',
      nav_asphalt_materials_help: 'Тоннаж асфальта, типы смесей и логистика',
      nav_inspections_help: '84 точки контроля + отслеживание RFI',
      nav_quality_help: 'Лабораторные испытания, допуски и журнал ПТК',
      nav_safety_help: 'Инциденты ОТиТБ, инструктажи и чек-листы',
      nav_issues_help: 'Открытые замечания с приоритетом и ответственным',
      nav_documents_help: 'Чертежи, ТУ и переписка по проекту',
      nav_reports_help: 'Генератор отчётов Excel и аналитические дашборды',


      // Dashboard
      kpi_workforce_present: 'Персонал на объекте сегодня',
      kpi_workforce_subtitle: '147 в месячном табеле / 182 в суточном списке',
      kpi_equipment_active: 'Работающая техника на трассе',
      kpi_equipment_total: 'Всего зарегистрировано единиц',
      kpi_progress_today: 'Суточный темп укладки',
      kpi_asphalt_placed: 'Уложено асфальтобетона сегодня',
      kpi_pending_inspections: 'Инспекции и RFI на рассмотрении',
      kpi_open_issues: 'Открытые дефекты и замечания',
      kpi_boq_progress: 'Выполнение контракта (ВОР)',

      // Smart Tabel
      tabel_title: 'Смарт Табель — Учет рабочего времени и посещаемости',
      tabel_discrepancy_alert: 'Внимание: В месячном табеле числится ~147 сотрудников, тогда как в ежедневном реестре 182 человека. Это разные наборы данных за разные периоды. Автоматическое слияние строго заблокировано во избежание искажения отчетности; требуется ручная сверка.',
      tabel_month: 'Отчетный месяц',
      tabel_department: 'Участок / Служба',
      tabel_search: 'Поиск по ФИО или профессии...',
      tabel_legend_0: '0: Явный ноль часов',
      tabel_legend_blank: 'Пусто: Значение не введено',
      tabel_legend_p: 'П: Прогул / Отсутствие',
      tabel_legend_a: 'А: Командировка / Перевод',
      tabel_legend_u: 'У: Уволен',
      tabel_signatories_title: 'Шестиуровневый маршрут утверждения табеля',
      tabel_export_excel: 'Экспорт в Excel (оригинальный формат)',
      tabel_anomaly_check: 'Автоматический контроль расхождений',

      // Road Map
      map_title: 'Интерактивная карта трассы и пикетажа (ПК)',
      map_search_pk: 'Перейти к пикету (напр. ПК115+00)...',
      map_layer_fleet: 'Техника и механизмы',
      map_layer_paving: 'Участки укладки асфальта',
      map_layer_inspections: 'Точки испытаний и контроля',
      map_layer_defects: 'Дефекты и замечания',
      map_approx_note: 'Отображение на основе проектного пикетажа (приблизительные координаты).',

      // Asphalt & Materials
      materials_title: 'Логистика асфальтобетона и инертных материалов',
      stage_dispatched: 'Отгружено с завода/карьера',
      stage_received: 'Принято на объект (весовая)',
      stage_accepted: 'Допущено лабораторией',
      stage_used: 'Уложено в конструктив',
      stage_remaining: 'Остаток на складе',
      asphalt_deliveries: 'Журнал партий асфальтобетонной смеси',
      batch_no: 'Партия №',
      mix_type: 'Тип смеси',
      truck_plate: 'Госномер самосвала',
      temp_dispatch: 'Темп. на АБЗ (°C)',
      temp_placement: 'Темп. укладки (°C)',
      temp_finish: 'Темп. уплотнения (°C)',
      station_placed: 'Участок укладки (ПК)',
      paving_layer: 'Конструктивный слой',

      // Daily Reports
      daily_reports_title: 'Журнал суточных отчетов и производства работ',
      weather_summary: 'Метеорологические условия',
      road_layers_progress: 'Прогресс по слоям дорожной одежды',
    },
  },
  uz: {
    sidebar: {
      group: {
        road_construction: "Yo'l qurilishi (A-380)",
        road_dashboard: 'Boshqaruv paneli',
        road_map: 'Trassa xaritasi',
        road_workforce: 'Xodimlar va tabel',
        road_equipment: 'Texnika',
        road_materials: 'Materiallar va asfalt',
        road_quality: 'Sifat nazorati',
        road_daily_reports: 'Kunlik hisobotlar',
      },
    },
    menu_layout: {
      mode_road_construction: "Yo'l qurilishi",
    },
    onboarding: {
      company_road_contractor: "Yo'l qurilish podratchi",
    },
    workspace: {
      section: {
        road_command: 'Boshqaruv markazi',
        road_construction: "Qurilish",
        road_resources: 'Resurslar',
        road_quality: 'Sifat va xavfsizlik',
      },
    },
    road: {
      title: "Yo'l qurilishini boshqarish tizimi",
      subtitle: "A-380 avtomobil yo'li km 673-698 (KRP/OCB/IQCBS-01)",
      project_code: 'Loyiha shifri',
      contract_duration: 'Shartnoma muddati',
      days: 'kun',
      days_remaining: 'kun qoldi',
      target_completion: 'Yakunlash sanasi',
      reference_date: 'Tayanch hisobot sanasi',
      main_road: "Asosiy 4 tasmali yo'l (25 km)",
      village_road: "Qishloqqa olib boruvchi yo'l (4 km)",
      dual_stationing: 'Qo‘shaloq piketaj tizimi',
      highway_km: 'Trassa kilometri (km)',
      project_chainage: 'Loyiha piketaji (PK)',

      // Navigation
      nav_overview: 'Umumiy ko‘rinish',
      nav_daily_reports: 'Kunlik hisobotlar',
      nav_workforce: 'Ishchi kuchi',
      nav_smart_tabel: 'Smart Tabel',
      nav_equipment: 'Texnika va park',
      nav_road_map: 'Trassa xaritasi (PK)',
      nav_boq_progress: 'BOQ va bajarilish',
      nav_asphalt_materials: 'Asfalt va materiallar',
      nav_rfi_inspections: 'RFI va tekshiruvlar',
      nav_quality_control: 'Sifat nazorati',
      nav_safety: 'Mehnat muhofazasi',
      nav_issues: 'Kamchiliklar va nuqsonlar',
      nav_documents: 'Hujjatlar',
      nav_reports: 'Hisobotlar',
      nav_settings: 'Sozlamalar',
      nav_inspections: 'Tekshiruvlar va RFI',
      nav_quality: 'Sifat nazorati',

      // Nav help tooltips (uz)
      nav_smart_tabel_help: 'Olti ustunli davomat jadvali va tasdiqlash zanjiri',
      nav_road_map_help: "Piketaj bo'yicha bajarilish va ikki tomonlama PK xaritasi",
      nav_boq_progress_help: 'Hajmlar jadvali (77 pozitsiya)',
      nav_workforce_help: 'Xodimlar registri va kunlik hisobga olish',
      nav_equipment_help: '111 birlik texnika registri va ishlatilish hisobi',
      nav_asphalt_materials_help: 'Asfalt tonnaji, qorishma turlari va logistika',
      nav_inspections_help: '84 ta nazorat nuqtasi va RFI kuzatish',
      nav_quality_help: 'Laboratoriya sinovlari, yo\'l qo\'yiladigan og\'ish va jurnal',
      nav_safety_help: 'HSE hodisalar, yo\'riqnomalar va tekshiruv varaqlari',
      nav_issues_help: 'Ochiq nuqsonlar ustuvori va mas\'uli bilan',
      nav_documents_help: 'Chizmalar, TU va loyiha bo\'yicha yozishmalar',
      nav_reports_help: 'Excel hisobot generatori va analitik ko\'rinishlar',


      // Dashboard
      dashboard_title: "Yo'l qurilishi boshqaruv markazi",
      kpi_workforce_present: 'Bugun obyektdagi xodimlar',
      kpi_workforce_subtitle: 'Oylik tabelda 147 / Kunlik ro‘yxatda 182 xodim',
      kpi_equipment_active: 'Trassada ishlayotgan texnikalar',
      kpi_equipment_total: 'Jami ro‘yxatga olingan texnika',
      kpi_progress_today: 'Bugungi qurilish sur’ati',
      kpi_asphalt_placed: 'Bugun yotqizilgan asfalt',
      kpi_pending_inspections: 'Kutilayotgan tekshiruvlar va RFI',
      kpi_open_issues: 'Ochiq nuqsonlar va e’tirozlar',
      kpi_boq_progress: 'Shartnoma BOQ bajarilishi',

      // Smart Tabel
      tabel_title: 'Smart Tabel — Ish vaqti va davomat hisobi',
      tabel_discrepancy_alert: 'Diqqat: Oylik tabelda ~147 nafar xodim qayd etilgan, kunlik hisobotda esa 182 kishi ko‘rsatilgan. Bu turli davrlar va ro‘yxatlarga tegishli. Ma’lumotlar sofligini saqlash uchun avtomatik birlashtirish taqiqlangan; qo‘lda tekshirish talab etiladi.',
      tabel_month: 'Hisobot oyi',
      tabel_department: 'Bo‘linma / Uchastka',
      tabel_search: 'F.I.Sh yoki kasb bo‘yicha qidiruv...',
      tabel_legend_0: '0: Aniq nol soat',
      tabel_legend_blank: 'Bo‘sh: Kiritilmagan',
      tabel_legend_p: 'П: Sababsiz kelmagan',
      tabel_legend_a: 'А: Xizmat safari / Boshqa joyga o‘tkazilgan',
      tabel_legend_u: 'У: Ishdan bo‘shatilgan',
      tabel_signatories_title: '6 bosqichli tasdiqlovchi shaxslar zanjiri',
      tabel_export_excel: 'Excel formatida yuklab olish',
      tabel_anomaly_check: 'Tizimli nomuvofiqliklarni tekshirish',

      // Road Map
      map_title: 'Interaktiv trassa va PK piketaj xaritasi',
      map_search_pk: 'Piketga o‘tish (masalan PK115+00)...',
      map_layer_fleet: 'Texnika va mexanizmlar',
      map_layer_paving: 'Asfalt yotqizish uchastkalari',
      map_layer_inspections: 'Laboratoriya sinov nuqtalari',
      map_layer_defects: 'Aniqlangan nuqsonlar',
      map_approx_note: 'Loyiha piketaji asosida taxminiy joylashuv ko‘rsatilgan.',

      // Asphalt & Materials
      materials_title: 'Asfalt-beton va inert materiallar logistikasi',
      stage_dispatched: 'Zavoddan jo‘natilgan',
      stage_received: 'Obyektda qabul qilingan (tarozi)',
      stage_accepted: 'Laboratoriya qabul qilgan',
      stage_used: 'Konstruksiyaga yotqizilgan',
      stage_remaining: 'Ombordagi qoldiq',
      asphalt_deliveries: 'Asfalt-beton qorishmasi partiyalari',
      batch_no: 'Partiya №',
      mix_type: 'Qorishma turi',
      truck_plate: 'Samosval davlat raqami',
      temp_dispatch: 'ABZ dagi harorat (°C)',
      temp_placement: 'Yotqizish harorati (°C)',
      temp_finish: 'Zichlash tugash harorati (°C)',
      station_placed: 'Yotqizish uchastkasi (PK)',
      paving_layer: 'Konstruktiv qatlam',

      // Daily Reports
      daily_reports_title: 'Kunlik hisobotlar va ishlar daftari',
      weather_summary: 'Ob-havo va iqlim sharoitlari',
      road_layers_progress: "Yo'l to'shamasi qatlamlari holati",
    },
  },
};

export function registerRoadTranslations() {
  for (const [lng, bundle] of Object.entries(roadConstructionTranslations)) {
    i18n.addResourceBundle(lng, 'translation', bundle, true, true);
  }
}

// Auto-register upon import
registerRoadTranslations();
