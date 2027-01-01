import { TheoryKnowledgeBase } from '../types';
import { SUBJECT_META, SOURCE_DOCUMENTS, CONTINUITY_REPORT } from './subject';
import { TOPIC_00_INTRO } from './chapter0Intro';
import { TOPIC_01_DIGITAL } from './chapter1Digital';
import { TOPIC_02_PDH } from './chapter2Pdh';
import { TOPIC_03_SDH } from './chapter3Sdh';
import { TOPIC_04_WDM_OTN } from './chapter4WdmOtn';
import { TOPIC_RELATIONS } from './relations';
import { SUPPLEMENTAL_ITEMS } from './supplements';
import { EXAM_QUESTIONS } from './examQuestions';

export const MERGED_KNOWLEDGE_BASE: TheoryKnowledgeBase = {
  subject: SUBJECT_META,
  sources: SOURCE_DOCUMENTS,
  topics: [
    TOPIC_00_INTRO,
    TOPIC_01_DIGITAL,
    TOPIC_02_PDH,
    TOPIC_03_SDH,
    TOPIC_04_WDM_OTN,
  ],
  relations: TOPIC_RELATIONS,
  supplements: SUPPLEMENTAL_ITEMS,
  examQuestions: EXAM_QUESTIONS,
  report: CONTINUITY_REPORT,
  updatedAt: '2026-12-28T07:40:00.000Z',
};
