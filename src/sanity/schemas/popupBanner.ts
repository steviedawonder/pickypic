import { defineType, defineField } from 'sanity';

export const popupBanner = defineType({
  name: 'popupBanner',
  title: '팝업 배너',
  type: 'document',
  fields: [
    defineField({
      name: 'isActive',
      title: '활성화',
      type: 'boolean',
      description: '활성화하면 홈페이지에 팝업이 표시됩니다.',
      initialValue: true,
    }),
    defineField({
      name: 'image',
      title: '배너 이미지',
      type: 'image',
      description: '팝업에 표시할 이미지를 업로드하세요.',
      options: { hotspot: true },
    }),
    defineField({
      name: 'video',
      title: '배너 영상',
      type: 'file',
      description: '이미지 대신 보여 줄 mp4 영상(H.264, 3MB 이하). 넣으면 이미지보다 우선합니다.',
      options: { accept: 'video/mp4' },
    }),
    defineField({
      name: 'videoWidth',
      title: '영상 가로(px)',
      type: 'number',
      description: '관리자 화면에서 업로드할 때 자동으로 저장됩니다.',
    }),
    defineField({
      name: 'videoHeight',
      title: '영상 세로(px)',
      type: 'number',
      description: '관리자 화면에서 업로드할 때 자동으로 저장됩니다.',
    }),
    defineField({
      name: 'linkUrl',
      title: '링크 URL',
      type: 'string',
      description: '배너 클릭 시 이동할 경로 (예: /rental)',
      initialValue: '/rental',
    }),
    defineField({
      name: 'altText',
      title: '이미지 설명',
      type: 'string',
      description: '접근성을 위한 이미지 설명 텍스트',
      initialValue: '피키픽 포토부스 렌탈 안내',
    }),
    defineField({
      name: 'showFrom',
      title: '노출 시작',
      type: 'datetime',
      description: '이 시각부터 보입니다. 비워 두면 시작 제한이 없습니다.',
    }),
    defineField({
      name: 'showUntil',
      title: '노출 종료',
      type: 'datetime',
      description: '이 시각이 되면 안 보입니다. 비워 두면 종료 제한이 없습니다.',
    }),
  ],
  preview: {
    select: {
      title: 'altText',
      subtitle: 'isActive',
      media: 'image',
    },
    prepare({ title, subtitle }) {
      return {
        title: title || '팝업 배너',
        subtitle: subtitle ? '✅ 활성화' : '❌ 비활성화',
      };
    },
  },
});
