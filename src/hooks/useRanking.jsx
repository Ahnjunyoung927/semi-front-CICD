import { useState, useEffect } from 'react';

const apiUrl = window.ENV?.API_URL || "http://localhost:8081";

export const useRanking = (isLoggedIn) => {
  const [personalRankList, setPersonalRankList] = useState([]);
  const [myRankInfo, setMyRankInfo] = useState({ rank: 0, totalUsers: 0 });
  const [localRankList, setLocalRankList] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!isLoggedIn) {
      setIsLoading(false);
      return;
    }

    const fetchPersonalRankList = async () => {
      setIsLoading(true);
      setError(null);

      try {
        const response = await fetch(`${apiUrl}/eco/stats/member-rank-10`);
        if (!response.ok) {
          throw new Error('랭킹 데이터를 불러오는데 실패했습니다.');
        }
        const data = await response.json();
        setPersonalRankList(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : String(err));
      } finally {
        setIsLoading(false);
      }
    };

    fetchPersonalRankList();
  }, [isLoggedIn]);

  return { personalRankList, myRankInfo, localRankList, isLoading, error };
};