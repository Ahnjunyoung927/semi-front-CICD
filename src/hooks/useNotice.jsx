import { useState, useCallback } from 'react';
import axios from 'axios';

const apiUrl = window.ENV?.API_URL || "http://localhost:8081";

export const useNotice = () => {
  // 초기값 빈 배열로 안전하게 설정
  const [notices, setNotices] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(false);

  // 1. 공지사항 목록 조회
  const fetchNotices = useCallback(async (page = 1) => {
    setLoading(true);
    try {
      const token = localStorage.getItem("accessToken");
      const response = await axios.get(apiUrl, {
        params: { page: page - 1 },
        headers: { "Authorization": `Bearer ${token}` }
      });

      // 데이터 구조 안전하게 파싱 (List든 PageResponse든 다 처리)
      const data = response.data;
      let safeContent = [];
      let safeCount = 0;

      if (data.content && Array.isArray(data.content)) {
          safeContent = data.content;
          safeCount = data.totalCount;
      } else if (Array.isArray(data)) {
          safeContent = data;
          safeCount = data.length;
      }

      setNotices(safeContent);
      setTotalCount(safeCount);

    } catch (error) {
      console.error("공지사항 목록 조회 실패:", error);
      setNotices([]); // 에러 시 빈 배열
    } finally {
      setLoading(false);
    }
  }, []);

  // 2. 공지사항 상세 조회
  const fetchNoticeDetail = async (boardNo) => {
    const token = localStorage.getItem("accessToken");
    const response = await axios.get(`${apiUrl}/eco/${boardNo}`, {
        headers: { "Authorization": `Bearer ${token}` }
    });
    return response.data;
  };

  // 3. 공지사항 등록 (FormData)
  const createNotice = async (noticeData, files) => {
    const formData = new FormData();
    const jsonBlob = new Blob([JSON.stringify(noticeData)], { type: "application/json" });
    formData.append("notice", jsonBlob);

    if (files && files.length > 0) {
      Array.from(files).forEach(file => formData.append("files", file));
    }

    const token = localStorage.getItem("accessToken");
    await axios.post(apiUrl, formData, {
      headers: { "Authorization": `Bearer ${token}` }
    });
  };

  // 4. 공지사항 수정 (FormData)
  const updateNotice = async (boardNo, noticeData, files) => {
    const formData = new FormData();
    const jsonBlob = new Blob([JSON.stringify(noticeData)], { type: "application/json" });
    formData.append("notice", jsonBlob);

    if (files && files.length > 0) {
      Array.from(files).forEach(file => formData.append("files", file));
    }

    const token = localStorage.getItem("accessToken");
    await axios.put(`${apiUrl}/eco/${boardNo}`, formData, {
      headers: { "Authorization": `Bearer ${token}` }
    });
  };

  // 5. 공지사항 삭제
  const deleteNotice = async (boardNo) => {
    const token = localStorage.getItem("accessToken");
    await axios.delete(`${apiUrl}/eco/${boardNo}`, {
      headers: { "Authorization": `Bearer ${token}` }
    });
  };

  // loading 변수 포함해서 리턴
  return {
    notices,
    totalCount,
    loading,
    fetchNotices,
    fetchNoticeDetail,
    createNotice,
    updateNotice,
    deleteNotice
  };
};